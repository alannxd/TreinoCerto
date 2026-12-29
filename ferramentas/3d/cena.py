"""Luz, câmera, cores e gravação, iguais em todas as demonstrações."""
import math
import os

import bpy
from mathutils import Vector


def cor(hexa):
    """Cor da marca em valor linear, como o Blender usa."""
    c = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


FUNDO, CORPO, ROUPA = '#1C1226', '#CFC5DB', '#4B3A66'
PRIMARIO, SECUNDARIO = '#FF5A36', '#FFB59F'
SECUNDARIO_NO_TECIDO = '#A8596A'  # a cor clara, sobre a bermuda, pareceria pele
ACO, ESTOFADO, ANILHA, BORRACHA, QUADRO = '#A79DBB', '#6A5889', '#6F8CFA', '#43355E', '#8A7FA3'


def material(nome, hexa, aspereza=0.5, metal=0.0):
    m = bpy.data.materials.get(nome)
    if m:
        return m
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = cor(hexa)
    b.inputs['Roughness'].default_value = aspereza
    b.inputs['Metallic'].default_value = metal
    return m


def pele(corpo, primarios, secundarios):
    """Material do corpo ou da bermuda, com os músculos acesos. Recebe {nome do músculo: cor em hexadecimal} ou listas."""
    tecido = corpo.name == 'bermuda'
    m = bpy.data.materials.new('tecido' if tecido else 'pele')
    m.use_nodes = True
    nos, liga = m.node_tree.nodes, m.node_tree.links
    b = nos['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.85 if tecido else 0.66
    b.inputs['Coat Weight'].default_value = 0

    def atributo(nome):
        a = nos.new('ShaderNodeAttribute')
        a.attribute_name = nome
        return a

    def conta(op, a, v):
        n = nos.new('ShaderNodeMath')
        n.operation = op
        liga.new(a, n.inputs[0])
        if isinstance(v, (int, float)):
            n.inputs[1].default_value = v
        else:
            liga.new(v, n.inputs[1])
        return n.outputs[0]

    def misturar(fator, de, para):
        n = nos.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        liga.new(fator, n.inputs['Factor'])
        for soquete, v in ((n.inputs[6], de), (n.inputs[7], para)):
            if isinstance(v, str):
                soquete.default_value = cor(v)
            else:
                liga.new(v, soquete)
        return n.outputs[2]

    # Na bermuda, o músculo aceso para antes da barra e do cós, que continuam na cor do tecido.
    miolo = None
    if tecido:
        sep = nos.new('ShaderNodeSeparateXYZ')
        liga.new(atributo('repouso').outputs['Vector'], sep.inputs[0])
        z = sep.outputs['Z']
        miolo = conta('MULTIPLY', conta('GREATER_THAN', z, 0.693), conta('LESS_THAN', z, 0.982))
    base = nos.new('ShaderNodeRGB')
    base.outputs[0].default_value = cor(ROUPA if tecido else CORPO)
    atual = base.outputs[0]
    aceso = None
    for lista, tom in ((secundarios, SECUNDARIO), (primarios, PRIMARIO)):
        for nome in lista:
            if tecido and nome == 'core':
                continue
            c = lista[nome] if isinstance(lista, dict) else SECUNDARIO_NO_TECIDO if tecido and tom == SECUNDARIO else tom
            faixa = nos.new('ShaderNodeMapRange')
            faixa.interpolation_type = 'SMOOTHSTEP'
            faixa.inputs['From Min'].default_value = 0.3
            faixa.inputs['From Max'].default_value = 0.62
            liga.new(atributo('m_' + nome).outputs['Fac'], faixa.inputs['Value'])
            fator = conta('MULTIPLY', faixa.outputs[0], miolo) if tecido else faixa.outputs[0]
            atual = misturar(fator, atual, c)
            if tom == PRIMARIO:
                aceso = fator if aceso is None else conta('MAXIMUM', aceso, fator)
    liga.new(atual, b.inputs['Base Color'])
    if aceso is not None:
        liga.new(atual, b.inputs['Emission Color'])
        liga.new(conta('MULTIPLY', aceso, 0.35), b.inputs['Emission Strength'])
    corpo.data.materials.clear()
    corpo.data.materials.append(m)


def _luz(nome, lugar, alvo, forca, tamanho, hexa='#FFFFFF'):
    d = bpy.data.lights.new(nome, 'AREA')
    d.energy, d.size, d.color = forca, tamanho, cor(hexa)[:3]
    d.shadow_filter_radius = 2
    d.shadow_maximum_resolution = 0.002
    o = bpy.data.objects.new(nome, d)
    bpy.context.collection.objects.link(o)
    o.location = lugar
    o.rotation_euler = (Vector(alvo) - Vector(lugar)).to_track_quat('-Z', 'Y').to_euler()


def montar(tamanho=480, amostras=32):
    s = bpy.context.scene
    # O Blender 5 voltou a chamar o Eevee pelo nome antigo.
    s.render.engine = 'BLENDER_EEVEE' if bpy.app.version[0] >= 5 else 'BLENDER_EEVEE_NEXT'
    s.eevee.taa_render_samples = amostras
    s.eevee.use_raytracing = False
    s.eevee.shadow_ray_count = 3
    s.eevee.shadow_step_count = 8
    s.render.resolution_x = s.render.resolution_y = tamanho
    s.view_settings.view_transform = 'Standard'
    s.world = s.world or bpy.data.worlds.new('mundo')
    s.world.use_nodes = True
    f = s.world.node_tree.nodes['Background']
    f.inputs[0].default_value = cor('#6A5C80')
    f.inputs[1].default_value = 0.35
    # O fundo sai exatamente na cor do app, qualquer que seja a luz.
    s.render.film_transparent = True
    if os.environ.get('MOTOR') == 'cycles':  # sem placa de vídeo, é muito mais rápido e o resultado é quase igual
        s.render.engine = 'CYCLES'
        s.cycles.device, s.cycles.samples, s.cycles.max_bounces = 'CPU', 8, 3
        s.cycles.use_denoising = s.render.use_persistent_data = True


def iluminar(direcao):
    """Luz principal ao lado da câmera, preenchimento do outro lado e contorno por trás."""
    d = Vector((direcao[0], direcao[1], 0)).normalized()
    lado = Vector((-d.y, d.x, 0))
    alto = Vector((0, 0, 1))
    alvo = (0, 0, 0.8)
    _luz('principal', d * 2.6 + lado * 1.8 + alto * 3.0, alvo, 150, 1.6)
    _luz('preenche', d * 2.6 - lado * 2.6 + alto * 1.2, alvo, 45, 2.5, '#D8CCFF')
    _luz('contorno', d * -2.6 + lado * -1.2 + alto * 2.6, alvo, 170, 1.4, '#C7B2FF')


def camera(direcao, centro, altura, lente=70):
    """Câmera na direção dada, com o centro no meio do quadro e a altura visível em metros."""
    c = bpy.data.cameras.new('camera')
    c.lens, c.sensor_width = lente, 36
    o = bpy.data.objects.new('camera', c)
    bpy.context.collection.objects.link(o)
    d = Vector(direcao).normalized()
    dist = altura / 2 / math.tan(c.angle / 2)
    o.location = Vector(centro) + d * dist
    o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o
