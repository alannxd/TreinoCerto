"""Gera os quadros das demonstrações.

blender -b --python gerar.py -- <corpo.blend> <pasta> <quadros> <largura> [ids...]
Com 0 quadros, só confere se algum aparelho atravessa o corpo.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cena  # noqa: E402
import conferir  # noqa: E402
import motor  # noqa: E402
from exercicios import EX  # noqa: E402

PROPORCAO = 1.25


def chao(centro, tam):
    """Disco que some nas bordas e recebe a sombra."""
    bpy.ops.mesh.primitive_circle_add(vertices=96, radius=tam * 0.6, fill_type='NGON', location=(centro.x, centro.y, 0))
    o = bpy.context.object
    m = bpy.data.materials.new('chao')
    m.use_nodes = True
    m.surface_render_method = 'BLENDED'
    nos, liga = m.node_tree.nodes, m.node_tree.links
    b = nos['Principled BSDF']
    b.inputs['Base Color'].default_value = cena.cor('#3A2A52')
    b.inputs['Roughness'].default_value = 0.8
    coord, grad = nos.new('ShaderNodeTexCoord'), nos.new('ShaderNodeVectorMath')
    grad.operation = 'LENGTH'
    liga.new(coord.outputs['Object'], grad.inputs[0])
    faixa = nos.new('ShaderNodeMapRange')
    faixa.interpolation_type = 'SMOOTHSTEP'
    faixa.inputs['From Min'].default_value, faixa.inputs['From Max'].default_value = tam * 0.12, tam * 0.5
    faixa.inputs['To Min'].default_value, faixa.inputs['To Max'].default_value = 0.9, 0.0
    liga.new(grad.outputs['Value'], faixa.inputs['Value'])
    liga.new(faixa.outputs[0], b.inputs['Alpha'])
    o.data.materials.append(m)
    o['chao'] = True
    return o


def enquadrar(olhar, todos, essenciais, folga):
    """Centro e largura para caber tudo, já com a perspectiva. As torres podem sair do quadro se fossem encolher a pessoa."""
    lado = Vector((0, 0, 1)).cross(olhar).normalized()
    cima = olhar.cross(lado)

    def caixa(pts, centro, dist):
        us, vs = [], []
        for p in pts:
            q = p - centro
            k = dist / max(0.3, dist - q.dot(olhar))
            us.append(q.dot(lado) * k)
            vs.append(q.dot(cima) * k)
        return min(us), max(us), min(vs), max(vs)

    centro, tam = sum(essenciais, Vector()) / len(essenciais), 3.0
    for _ in range(12):
        dist = tam / 2 / (18 / 70)
        e, c = caixa(essenciais, centro, dist), caixa(todos, centro, dist)
        sobra = 0.22 * max(e[1] - e[0], e[3] - e[2])
        u0, v0 = max(c[0], e[0] - sobra), max(c[2], e[2] - sobra)
        u1, v1 = min(c[1], e[1] + sobra), min(c[3], e[3] + sobra)
        centro = centro + lado * (u0 + u1) / 2 + cima * (v0 + v1) / 2
        tam = max(u1 - u0, (v1 - v0) * PROPORCAO) * folga
    return centro, tam


def pontos_da_cena(com_torres):
    """Pontos de tudo o que aparece, menos o chão."""
    bpy.context.view_layer.update()
    dep = bpy.context.evaluated_depsgraph_get()
    r = []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.hide_render or 'chao' in o or ('fora' in o and not com_torres):
            continue
        e = o.evaluated_get(dep)
        vs = e.data.vertices
        passo = 40 if o.name == 'corpo' else 1
        r += [e.matrix_world @ vs[k].co for k in range(0, len(vs), passo)]
    return r


def gerar(nome, blend, pasta, quadros, largura):
    bpy.ops.wm.open_mainfile(filepath=blend)
    d = EX[nome]
    s = bpy.context.scene
    cena.montar(largura, 40)
    s.render.resolution_y = int(largura / PROPORCAO)
    for o in ('corpo', 'bermuda'):
        cena.pele(bpy.data.objects[o], d['primario'], d['secundario'])
    corpo = motor.Corpo(bpy.data.objects['esqueleto'])
    segue = d['pecas']()

    guia = d.get('guia')

    def aplicar(t):
        q = motor.misturar(d['inicio'], d['fim'], t)
        # Mãos presas a uma alavanca seguem o arco dela.
        if guia:
            q.update(guia(t))
        q['t'] = t
        p = corpo.pose(q)
        for f in segue:
            f(p)
        return p

    conferir.encostar(aplicar)
    if quadros == 0:
        conferir.conferir(nome, aplicar)
        return

    a, e = math.radians(d['vista']), math.radians(d['sobe'])
    olhar = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    todos, essenciais = [], []
    for t in (0, 0.5, 1):
        aplicar(t)
        todos += pontos_da_cena(True)
        essenciais += pontos_da_cena(False)
    centro, tam = enquadrar(olhar, todos, essenciais, d.get('folga', 1.07))
    chao(centro, tam)
    cena.iluminar(olhar)
    for o in s.objects:
        if o.type == 'LIGHT':
            o.location += Vector((centro.x, centro.y, 0))
    cena.camera(olhar, centro, tam)
    os.makedirs(os.path.join(pasta, nome), exist_ok=True)
    for k in range(quadros):
        if os.path.exists(os.path.join(pasta, nome, f'{k:02d}.png')):
            continue
        aplicar(k / max(1, quadros - 1))
        s.render.filepath = os.path.join(pasta, nome, f'{k:02d}.png')
        bpy.ops.render.render(write_still=True)
    print('GEROU', nome)


if __name__ == '__main__':
    blend, pasta, quadros, largura, *ids = sys.argv[sys.argv.index('--') + 1:]
    for nome in ids or list(EX):
        try:
            gerar(nome, blend, pasta, int(quadros), int(largura))
        except Exception:
            import traceback
            print('FALHOU', nome)
            traceback.print_exc()
