"""Encosta os estofados no corpo, mede se algum aparelho atravessa a pessoa e procura trancos no movimento."""
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

AFUNDA = 0.012  # quanto o estofado cede com o peso
TOLERA, TOLERA_MACIO, TOLERA_MAO = 0.012, 0.03, 0.03
BRACO = ('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')
MAO = BRACO[2:]


TECIDO = 0.009  # espessura e folga da bermuda sobre a pele


def _corpo(dep):
    """Corpo inteiro na pose atual: pontos e faces."""
    o = bpy.data.objects['inteiro']
    e = o.evaluated_get(dep)
    m = e.to_mesh()
    r = [e.matrix_world @ v.co for v in m.vertices], [tuple(f.vertices) for f in m.polygons]
    e.to_mesh_clear()
    return r


def _regiao():
    """'mao', 'braco', 'roupa' ou '' para cada ponto da malha."""
    o = bpy.data.objects['inteiro']
    nomes = {g.index: g.name for g in o.vertex_groups}
    r = []
    for v in o.data.vertices:
        g = max(v.groups, key=lambda g: g.weight, default=None)
        n = nomes.get(g.group, '') if g else ''
        r.append('mao' if n.startswith(MAO) else 'braco' if n.startswith(BRACO) else 'roupa' if 0.665 < v.co.z < 1.012 else '')
    return r


def encostar(aplicar):
    """Move cada estofado na direção marcada até o corpo tocar nele, sem entrar."""
    almofadas = [o for o in bpy.data.objects if 'apoio' in o]
    if not almofadas:
        return
    perto, r = {o.name: 9.0 for o in almofadas}, _regiao()
    for t in (0, 0.5, 1):
        aplicar(t)
        bpy.context.view_layer.update()
        dep = bpy.context.evaluated_depsgraph_get()
        vs, _f = _corpo(dep)
        pontos = [v for k, v in enumerate(vs) if r[k] in ('', 'roupa')]
        bracos = [v for k, v in enumerate(vs) if r[k] == 'braco']
        for o in almofadas:
            n = Vector(o['apoio'])
            inv = o.matrix_world.inverted()
            meia = [max(abs(c[i]) for c in o.bound_box) for i in range(3)]
            menor = min(range(3), key=lambda i: meia[i])
            borda = [m - (0 if i == menor else 0.025) for i, m in enumerate(meia)]
            for v in bracos if o['bracos'] else pontos:
                q = inv @ v
                if all(abs(q[i]) < borda[i] for i in range(3) if i != menor):
                    s = (v - o.matrix_world.translation).dot(n)
                    if s > -0.16:
                        perto[o.name] = min(perto[o.name], s - meia[menor])
    for o in almofadas:
        d = perto[o.name]
        if d > 0.2:  # nada em cima
            continue
        d += AFUNDA
        if d > 0.09 or d < -0.14:
            print('BOIA', o.name, 'longe do corpo:', round(d, 3), tuple(round(v, 2) for v in o.location))
        o.location += Vector(o['apoio']) * max(-0.2, min(0.12, d))


def _amostras(e, passo=0.025):
    """Pontos ao longo das arestas, porque um perfil longo só tem vértices nas pontas."""
    m = e.data
    r = [e.matrix_world @ v.co for v in m.vertices]
    for a in m.edges:
        p, q = r[a.vertices[0]], r[a.vertices[1]]
        n = int((q - p).length / passo)
        for k in range(1, n):
            r.append(p.lerp(q, k / n))
    return r


RAIOS = [Vector(v).normalized() for v in ((0.31, 0.12, 0.94), (-0.77, 0.55, 0.32), (0.21, -0.93, 0.3))]


def _dentro(arvore, p):
    """Conta quantas vezes um raio cruza a pele: número ímpar é dentro. Vale a maioria de três raios."""
    votos = 0
    for d in RAIOS:
        q, n = p.copy(), 0
        for _ in range(40):
            c = arvore.ray_cast(q, d)[0]
            if c is None:
                break
            q, n = c + d * 1e-4, n + 1
        votos += n % 2
    return votos > 1


def trancos(nome, aplicar, quadros=48):
    """Percorre os quadros do vídeo e avisa quando mão, cotovelo ou joelho salta de um para o outro."""
    antes, pior = [], {}
    for k in range(quadros):
        p = aplicar(k / (quadros - 1))
        agora = {a: v.copy() for a, v in p.items() if a.startswith(('pega_', 'pulso_', 'cotovelo_', 'joelho_', 'tornozelo_'))}
        agora.update({'dedos_' + s: p['P']['middle_01_' + s].translation.copy() for s in 'lr'})
        antes = (antes + [agora])[-3:]
        if len(antes) == 3:
            for a in agora:
                salto = (antes[2][a] - 2 * antes[1][a] + antes[0][a]).length
                if salto > max(0.01, pior.get(a, 0)):
                    pior[a] = salto
    for a, salto in pior.items():
        print(f'TRANCO {nome} {a} {salto * 100:.1f}cm')


def conferir(nome, aplicar, tempos=(0, 0.25, 0.5, 0.75, 1)):
    """Escreve uma linha para cada peça que entra no corpo além do aceitável."""
    pior, reg, longe = {}, _regiao(), {}
    for t in tempos:
        for k, v in aplicar(t).items():
            if k.startswith('falta_') and v > 0.012 and v > longe.get(k, (0,))[0]:
                longe[k] = (v, t)
        bpy.context.view_layer.update()
        dep = bpy.context.evaluated_depsgraph_get()
        vs, fs = _corpo(dep)
        arvore = BVHTree.FromPolygons(vs, fs)
        for o in bpy.context.scene.objects:
            if o.type != 'MESH' or o.name in ('corpo', 'bermuda', 'inteiro') or 'chao' in o or o.name.startswith('cabo'):
                continue
            for p in _amostras(o.evaluated_get(dep)):
                c, n, i, d = arvore.find_nearest(p, 0.15)
                if c is None:
                    continue
                onde = reg[fs[i][0]]
                folga = TECIDO if onde == 'roupa' else 0
                if d < 0.002 or (d > folga and (p - c).dot(n) > 0):
                    continue
                d = folga + (d if _dentro(arvore, p) else -d)
                limite = TOLERA_MAO if onde == 'mao' else TOLERA_MACIO if 'macio' in o else TOLERA
                if d > limite and d > pior.get(o.name, (0,))[0]:
                    pior[o.name] = (round(d, 3), t, onde, tuple(round(v, 2) for v in (p.x, -p.y, p.z)))
    for k, (v, t) in longe.items():
        print(f'SOLTA {nome} {k[6:]} {v * 100:.1f}cm t={t}')
    for peca, (d, t, onde, lugar) in sorted(pior.items(), key=lambda x: -x[1][0]):
        print(f'ATRAVESSA {nome} {peca} {d * 100:.1f}cm t={t} {onde} em {lugar}')
    trancos(nome, aplicar)
    print('CONFERIDO', nome, len(pior))
