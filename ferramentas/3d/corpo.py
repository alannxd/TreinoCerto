"""Cria o corpo usado nas demonstrações e marca a região de cada músculo.

Uso: blender -b --python corpo.py -- <saida.blend>
O corpo vem do MakeHuman (CC0), pelo complemento MPFB do Blender.
A pessoa olha para -Y, o lado esquerdo dela fica em +X e as medidas são em metros.
"""
import math
import sys

import bpy
from mathutils import Vector

GRUPOS = [
    'peito', 'costas', 'ombros', 'biceps', 'triceps', 'quadriceps', 'posterior', 'gluteos', 'panturrilha', 'core',
    'antebraco', 'trapezio', 'lombar', 'adutores', 'abdutores', 'ombro_tras',
]


def suave(a, b, x):
    """0 em a, 1 em b, com passagem suave."""
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def janela(x, ini, fim, borda):
    return suave(ini - borda, ini + borda, x) * (1 - suave(fim - borda, fim + borda, x))


def pesos(p, n, osso, junto):
    """Peso de cada músculo num ponto do corpo em repouso. p e n já espelhados para x >= 0."""
    def ao_longo(nome):
        a, b = osso[nome]
        return (p - a).dot(b - a) / (b - a).length_squared

    def virado(x, y, z, de=0.15, ate=0.45):
        return suave(de, ate, n.dot(Vector((x, y, z)).normalized()))

    def oval(u, v, k=2.3):
        """1 dentro de um oval de raio 1, com borda suave."""
        return 1 - suave(0.8, 1.2, (abs(u) ** k + abs(v) ** k) ** (1 / k))

    def angulo(x, y, z=0.0):
        """Desvio, em graus, entre a superfície e a direção para onde o músculo olha."""
        return math.degrees(n.angle(Vector((x, y, z)), 0))

    def no_membro(t, meio, meia, desvio, abertura):
        return oval((t - meio) / meia, desvio / abertura)

    x, y, z = p
    coxa, canela = ao_longo('thigh_l'), ao_longo('calf_l')
    braco, ante = ao_longo('upperarm_l'), ao_longo('lowerarm_l')
    tronco = junto['tronco']
    perna = min(1, junto['coxa'] + junto['quadril'] * suave(1.0, 0.92, z))
    r = {}
    # Reto femoral no meio, vasto lateral e a "gota" do vasto medial perto do joelho.
    r['quadriceps'] = perna * max(
        no_membro(coxa, 0.5, 0.4, angulo(0.35, -1), 52),
        no_membro(coxa, 0.52, 0.34, angulo(1, -0.5), 42),
        no_membro(coxa, 0.74, 0.16, angulo(-0.75, -1), 44))
    r['posterior'] = perna * max(
        no_membro(coxa, 0.58, 0.33, angulo(0.5, 1), 42), no_membro(coxa, 0.58, 0.31, angulo(-0.5, 1), 40))
    r['adutores'] = perna * no_membro(coxa - 0.25 * suave(0, 1, n.y), 0.28, 0.3, angulo(-1, -0.25), 48)
    r['gluteos'] = oval((x - 0.098) / 0.095, (z - 0.9 - 0.25 * (x - 0.098)) / 0.105) * virado(0.25, 1, 0, 0.05, 0.3)
    r['abdutores'] = oval((y + 0.005) / 0.075, (z - 0.985) / 0.07) * virado(1, 0.1, 0, 0.4, 0.65)
    r['panturrilha'] = junto['canela'] * max(
        no_membro(canela, 0.31, 0.23, angulo(-0.7, 1), 44), no_membro(canela, 0.28, 0.21, angulo(0.7, 1), 44))
    # Peitoral em leque: largo no esterno, estreito e mais alto na direção da axila.
    abre = 0.088 - 0.2 * max(0, x - 0.09)
    r['peito'] = oval((x - 0.1) / 0.092, (z - 1.293 - 0.12 * (x - 0.1)) / abre, 2.6) * virado(0.15, -1, 0, 0.2, 0.42)
    # Reto abdominal em gomos, separados por linhas finas, e oblíquos ao lado.
    gomos = 0
    for meio, alto, larg in ((1.168, 0.034, 0.05), (1.098, 0.034, 0.052), (1.028, 0.034, 0.052), (0.94, 0.05, 0.045)):
        gomos = max(gomos, oval((x - 0.034) / (larg * 0.58), (z - meio) / alto, 3))
    r['core'] = max(gomos * virado(0, -1, 0, 0.2, 0.4), tronco * 0.75 * oval((z - 1.05) / 0.1, angulo(1, -0.8) / 32))
    # O trapézio desenha um losango: largo na linha dos ombros, fino embaixo e no pescoço.
    largura = 0.16 * suave(1.1, 1.42, z) if z < 1.4 else 0.16 - 0.12 * suave(1.4, 1.5, z)
    r['trapezio'] = (1 - suave(largura - 0.012, largura + 0.012, x)) * janela(z, 1.13, 1.53, 0.02) * virado(0, 1, 0.75, 0.25, 0.5)
    # Grande dorsal: sobe da lombar e abre até a axila.
    dentro = 0.105 - 0.09 * suave(1.02, 1.2, z)
    r['costas'] = tronco * janela(z, 1.045, 1.325 + 0.2 * max(0, x - 0.1), 0.022) * suave(dentro - 0.01, dentro + 0.01, x)
    r['costas'] *= virado(0.5, 1, 0, 0.3, 0.52) * (1 - suave(0.3, 0.6, r['trapezio']))
    r['lombar'] = oval((x - 0.036) / 0.032, (z - 1.045) / 0.115, 2.6) * virado(0, 1, 0, 0.3, 0.55)
    ombro = (junto['braco'] + junto['clavicula'] * 0.8) * suave(0.16, 0.185, x)
    # O deltoide termina em ponta no lado do braço.
    r['ombros'] = ombro * oval(max(0, braco) / (0.5 - 0.0022 * angulo(1, 0, 1)), max(0, angulo(1, 0, 0.8) - 25) / 68)
    r['ombro_tras'] = r['ombros'] * virado(0.2, 1, 0.1, 0.1, 0.35)
    r['biceps'] = junto['braco'] * no_membro(braco, 0.66, 0.29, angulo(-0.1, -1, 0.1), 58)
    r['triceps'] = junto['braco'] * max(
        no_membro(braco, 0.52, 0.32, angulo(0.6, 1, 0.5), 48), no_membro(braco, 0.58, 0.32, angulo(-0.5, 1, -0.5), 46))
    r['antebraco'] = junto['ante'] * (1 - suave(0.55, 0.8, ante)) * suave(-0.02, 0.08, ante)
    return r


def suavizar(bm, vezes, fixos=frozenset()):
    for _ in range(vezes):
        novo = {}
        for v in bm.verts:
            if v not in fixos and v.link_edges:
                viz = [e.other_vert(v).co for e in v.link_edges]
                novo[v] = v.co.lerp(sum(viz, Vector()) / len(viz), 0.5)
        for v, c in novo.items():
            v.co = c


BARRA_PERNA, CINTURA = 0.665, 1.012


def vestir(corpo):
    """Costura a bermuda em volta do corpo e retira a pele que fica debaixo dela."""
    import bmesh
    from mathutils.bvhtree import BVHTree

    m = corpo.data
    alvo = BVHTree.FromPolygons([v.co.copy() for v in m.vertices], [tuple(f.vertices) for f in m.polygons])
    roupa = corpo.copy()
    roupa.data = m.copy()
    roupa.name = 'bermuda'
    bpy.context.collection.objects.link(roupa)

    bm = bmesh.new()
    bm.from_mesh(roupa.data)
    dentro = lambda c: BARRA_PERNA < c.z < CINTURA and abs(c.x) < 0.27
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(dentro(v.co) for v in f.verts)], context='FACES')
    bm.verts.ensure_lookup_table()
    borda = {v for v in bm.verts if v.is_boundary}
    # Barras retas, como um tecido cortado.
    for v in borda:
        v.co.z = BARRA_PERNA if v.co.z < 0.8 else CINTURA
    vizinhos = {v: [e.other_vert(v) for e in v.link_edges if e.is_boundary] for v in borda}
    for _ in range(40):
        novo = {v: v.co.lerp((n[0].co + n[1].co) / 2, 0.5) for v, n in vizinhos.items() if len(n) == 2}
        for v, c in novo.items():
            v.co = c
    suavizar(bm, 260, borda)
    bm.normal_update()
    folga = lambda z: 0.008 + 0.013 * (1 - suave(0.68, 0.86, z)) + 0.004 * suave(0.95, CINTURA, z)
    for _ in range(6):
        for v in bm.verts:
            perto, normal, _i, _d = alvo.find_nearest(v.co)
            falta = folga(v.co.z) - (v.co - perto).dot(normal)
            if falta > 0:
                v.co += normal * falta
        suavizar(bm, 8)
    # Dobra da barra e do cós: o tecido vira para dentro e ganha espessura.
    bm.normal_update()
    arestas = [e for e in bm.edges if e.is_boundary]
    dentro_da_barra = bmesh.ops.extrude_edge_only(bm, edges=arestas)
    for v in [g for g in dentro_da_barra['geom'] if isinstance(g, bmesh.types.BMVert)]:
        perto, normal, _i, _d = alvo.find_nearest(v.co)
        v.co = perto - normal * 0.011
        v.co.z += 0.004 if v.co.z < 0.8 else -0.004
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(roupa.data)
    bm.free()

    bm = bmesh.new()
    bm.from_mesh(m)
    coberto = lambda c: BARRA_PERNA + 0.035 < c.z < CINTURA - 0.055 and abs(c.x) < 0.25
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(coberto(v.co) for v in f.verts)], context='FACES')
    # A pele afunda debaixo do cós, para não transbordar quando o tronco dobra.
    bm.normal_update()
    normais = {v: v.normal.copy() for v in bm.verts if CINTURA - 0.1 < v.co.z < CINTURA + 0.02 and abs(v.co.x) < 0.2}
    for v, n in normais.items():
        v.co -= n * 0.007 * (1 - suave(CINTURA - 0.012, CINTURA + 0.02, v.co.z))
    bm.to_mesh(m)
    bm.free()
    return roupa


def alisar_dobras(o):
    """Suaviza o peso dos ossos e corrige as dobras, para ombro, quadril e joelho não estourarem."""
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
    bpy.ops.object.vertex_group_smooth(group_select_mode='BONE_DEFORM', factor=0.5, repeat=4)
    bpy.ops.object.mode_set(mode='OBJECT')
    o.select_set(False)
    o.modifiers['Armature'].use_deform_preserve_volume = True
    c = o.modifiers.new('dobras', 'CORRECTIVE_SMOOTH')
    c.factor, c.iterations, c.smooth_type, c.use_only_smooth = 0.5, 90, 'LENGTH_WEIGHTED', False


def guardar_inteiro(corpo):
    """Cópia leve e invisível do corpo sem recortes, para conferir.py medir distâncias."""
    o = corpo.copy()
    o.data = corpo.data.copy()
    o.name = 'inteiro'
    bpy.context.collection.objects.link(o)
    d = o.modifiers.new('leve', 'DECIMATE')
    d.ratio = 0.12
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_move_to_index(modifier='leve', index=0)
    bpy.ops.object.modifier_apply(modifier='leve')
    o.modifiers['dobras'].iterations = 8
    o.hide_render = True


def criar():
    from bl_ext.user_default.mpfb.services.humanservice import HumanService
    from bl_ext.user_default.mpfb.services.targetservice import TargetService

    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    medidas = TargetService.get_default_macro_info_dict()
    medidas.update(gender=1.0, age=0.5, muscle=0.92, weight=0.5, proportions=0.9, height=0.5)
    corpo = HumanService.create_human(macro_detail_dict=medidas, scale=0.1)
    esqueleto = HumanService.add_builtin_rig(corpo, 'game_engine')
    corpo.name, esqueleto.name = 'corpo', 'esqueleto'

    bpy.context.view_layer.objects.active = corpo
    corpo.select_set(True)
    bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    corpo.modifiers.remove(corpo.modifiers['Hide helpers'])
    # Fica só o corpo e os olhos. O resto é geometria de apoio do MakeHuman.
    nomes = {g.index: g.name for g in corpo.vertex_groups}
    manter = {'body', 'helper-l-eye', 'helper-r-eye'}
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(corpo.data)
    camada = bm.verts.layers.deform.verify()
    fora = [v for v in bm.verts if not any(nomes[i] in manter for i in v[camada].keys())]
    bmesh.ops.delete(bm, geom=fora, context='VERTS')
    bm.to_mesh(corpo.data)
    bm.free()

    # Malha mais fina antes de pintar, para a borda dos músculos sair lisa.
    fina = corpo.modifiers.new('fina', 'SUBSURF')
    fina.levels = 2
    bpy.ops.object.modifier_move_to_index(modifier='fina', index=0)
    bpy.ops.object.modifier_apply(modifier='fina')

    m = corpo.data
    osso = {b.name: (b.head_local.copy(), b.tail_local.copy()) for b in esqueleto.data.bones}
    partes = {
        'tronco': ['spine_01', 'spine_02', 'spine_03', 'pelvis', 'clavicle_l', 'clavicle_r'], 'quadril': ['pelvis'],
        'coxa': ['thigh_l', 'thigh_r'], 'canela': ['calf_l', 'calf_r'], 'braco': ['upperarm_l', 'upperarm_r'],
        'ante': ['lowerarm_l', 'lowerarm_r'], 'clavicula': ['clavicle_l', 'clavicle_r', 'spine_03'],
    }
    valores = {g: [] for g in GRUPOS}
    repouso = []
    for v in m.vertices:
        g = {nomes[e.group]: e.weight for e in v.groups if e.group in nomes}
        junto = {k: min(1.0, sum(g.get(o, 0) for o in l)) for k, l in partes.items()}
        s = -1 if v.co.x < 0 else 1
        p = Vector((abs(v.co.x), v.co.y, v.co.z))
        n = Vector((v.normal.x * s, v.normal.y, v.normal.z))
        w = pesos(p, n, osso, junto)
        for nome in GRUPOS:
            valores[nome].append(max(0.0, min(1.0, w[nome])))
        repouso.extend(v.co)
    for nome in GRUPOS:
        m.attributes.new('m_' + nome, 'FLOAT', 'POINT').data.foreach_set('value', valores[nome])
    m.attributes.new('repouso', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', repouso)
    for g in list(corpo.vertex_groups):
        if g.name.startswith(('helper', 'joint')) or g.name in ('HelperGeometry', 'JointCubes', 'body', 'Left', 'Mid', 'Right'):
            corpo.vertex_groups.remove(g)
    m.materials.clear()
    for f in m.polygons:
        f.use_smooth = True
        f.material_index = 0
    corpo.select_set(False)
    alisar_dobras(corpo)
    guardar_inteiro(corpo)
    vestir(corpo)
    return corpo


if __name__ == '__main__':
    criar()
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--') + 1], compress=True)
    print('PRONTO')
