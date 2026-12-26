"""Coloca o corpo numa pose e desenha os aparelhos.

Quem escreve um exercício usa (x, f, z) em metros: x para o lado esquerdo da pessoa, f para a frente e z para cima.
Os dados valem para o lado esquerdo e são espelhados. Para o lado direito ser diferente, use o mesmo nome com _d.
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

import cena

X, Z = Vector((1, 0, 0)), Vector((0, 0, 1))
rad = math.radians


def mundo(p):
    """(x, f, z) para as coordenadas do Blender, em que a frente é -Y."""
    return Vector((p[0], -p[1], p[2]))


def base(frente, lado):
    """Matriz com o eixo Y em frente e o X o mais perto possível de lado."""
    y = frente.normalized()
    x = (lado - y * lado.dot(y)).normalized()
    return Matrix((x, y, x.cross(y))).transposed()


def dois_ossos(raiz, alvo, a, b, dica):
    """Ponto do meio (cotovelo ou joelho) e ponta alcançada."""
    v = alvo - raiz
    d = max(v.length, abs(a - b) + 1e-3)
    # Perto do limite, o braço estica aos poucos. Sem isso o cotovelo dá um tranco ao travar.
    firme, resto = (a + b) * 0.982, (a + b) * 0.0175
    if d > firme:
        d = firme + resto * (1 - math.exp(-(d - firme) / resto))
    u = v.normalized()
    k = (a * a - b * b + d * d) / (2 * d)
    lado = (dica - u * dica.dot(u)).normalized()
    return raiz + u * k + lado * math.sqrt(max(0, a * a - k * k)), raiz + u * d


def misturar(a, b, t):
    """Interpola números, tuplas e dicionários. Textos e booleanos vêm do início."""
    if isinstance(a, dict):
        r = {k: misturar(v, b.get(k, v), t) for k, v in a.items()}
        for k, m in a.items():
            if k.startswith('arco_'):  # ponto por onde a mão passa na metade do caminho
                k = k[5:]
                r[k] = tuple(2 * (t - 0.5) * (t - 1) * i + 4 * t * (1 - t) * c + 2 * t * (t - 0.5) * f for i, c, f in zip(a[k], m, b[k]))
        return r
    if isinstance(a, (tuple, list)):
        return tuple(misturar(x, y, t) for x, y in zip(a, b))
    if isinstance(a, (int, float)) and not isinstance(a, bool):
        return a + (b - a) * t
    return a


class Corpo:
    def __init__(self, esqueleto):
        self.rig = esqueleto
        self.r = {b.name: b.matrix_local.copy() for b in esqueleto.data.bones}
        self.ini = {b.name: b.head_local.copy() for b in esqueleto.data.bones}
        self.pai = {b.name: b.parent.name if b.parent else None for b in esqueleto.data.bones}
        self.ordem = [b.name for b in esqueleto.data.bones]  # pais antes dos filhos
        i = self.ini
        self.braco = (i['lowerarm_l'] - i['upperarm_l']).length
        self.ante = (i['hand_l'] - i['lowerarm_l']).length
        self.coxa = (i['calf_l'] - i['thigh_l']).length
        self.canela = (i['foot_l'] - i['calf_l']).length
        self.mao0 = {}
        for s in 'lr':
            dedos = (i['middle_01_' + s] - i['hand_' + s]).normalized()
            largo = i['index_01_' + s] - i['pinky_01_' + s]
            normal = dedos.cross(largo).normalized()
            ponta = i['middle_03_' + s] - i['middle_01_' + s]
            if normal.dot(ponta.normalized()) < 0:
                normal = -normal
            self.mao0[s] = (dedos, normal)

    def pose(self, q):
        """Aplica a pose e devolve pontos úteis para os aparelhos."""
        i, P = self.ini, {}
        giro = Matrix.Rotation(rad(q.get('tronco', 0)), 3, 'X') @ Matrix.Rotation(rad(q.get('rolagem', 0)), 3, 'Z')
        giro = Matrix.Rotation(rad(q.get('inclina', 0)), 3, 'Y') @ giro
        quadril = mundo(q['quadril'])

        def por(nome, lugar, rot):
            P[nome] = Matrix.Translation(lugar) @ (rot @ self.r[nome].to_3x3()).to_4x4()

        def preso(nome, extra=None):
            """Segue o osso pai, com uma rotação a mais em torno do próprio início."""
            pai = P[self.pai[nome]] @ self.r[self.pai[nome]].inverted()
            rot = pai.to_3x3() @ (extra or Matrix.Identity(3))
            por(nome, pai @ i[nome], rot)

        P['Root'] = self.r['Root'].copy()
        # A bacia pode girar menos que o tronco, como num abdominal.
        bacia = giro @ Matrix.Rotation(rad(q.get('bacia', 0)), 3, 'X')
        por('pelvis', quadril, bacia)
        curva = q.get('curva', 0) - q.get('bacia', 0)
        for n in ('spine_01', 'spine_02', 'spine_03'):
            preso(n, Matrix.Rotation(rad(curva / 3), 3, 'X') @ Matrix.Rotation(rad(q.get('torce', 0) / 3), 3, 'Z'))
        for n in ('neck_01', 'head'):
            preso(n, Matrix.Rotation(rad(q.get('cabeca', 0) / 2), 3, 'X'))
        peito = P['spine_03'].to_3x3() @ self.r['spine_03'].to_3x3().inverted()

        pontos = {'peito': peito, 'quadril': quadril, 'bacia': bacia, 't': q.get('t', 0)}
        # Leva pontos do corpo em pé para onde o alto do tronco está.
        pontos['solto'] = P['spine_03'] @ self.r['spine_03'].inverted()
        for s, sinal in (('l', 1), ('r', -1)):
            def campo(nome, padrao=None):
                v = q.get(nome + '_d') if s == 'r' and nome + '_d' in q else q.get(nome, padrao)
                return v

            def vetor(v):
                v = mundo(v)
                v.x *= sinal
                return v

            # ---- braço ----
            pega = vetor(campo('mao', (0.27, 0.05, 0.8)))
            if campo('mao_no_tronco'):
                pega = P['spine_03'] @ self.r['spine_03'].inverted() @ pega
            eixo = vetor(campo('pega', (1, 0, 0))).normalized()
            palma = vetor(campo('palma', (0, 1, 0))).normalized()
            dica = vetor(campo('cotovelo', (0.5, -1, -0.3)))
            if campo('dica_no_tronco'):
                dica = peito @ dica
            # A clavícula acompanha o braço quando ele sobe, e encolhe ou avança quando pedido.
            solto = P['spine_03'] @ self.r['spine_03'].inverted()
            ombro = solto @ i['upperarm_' + s]
            sobe = max(0.0, (pega - ombro).normalized().dot(peito @ Z))
            erguer = 20 * sobe + campo('encolher', 0)
            escapula = campo('escapula', 0)  # positivo avança, negativo junta atrás
            extra = Matrix.Rotation(rad(-erguer * sinal), 3, 'Y') @ Matrix.Rotation(rad(-escapula * sinal), 3, 'Z')
            preso('clavicle_' + s, extra)
            ombro = P['clavicle_' + s] @ self.r['clavicle_' + s].inverted() @ i['upperarm_' + s]

            aberta = campo('mao_aberta', False)
            fundo, altura = (0.06, 0.025) if aberta else (0.075, 0.032)
            if campo('braco'):
                # Ângulos do braço e do antebraço de lado: 180 = para baixo, 90 = para a frente. abre leva para o lado.
                a1, a2 = campo('braco')
                de_lado = Matrix.Rotation(rad(-campo('abre', 6)) * sinal, 3, 'Y')
                de_lado2 = Matrix.Rotation(rad(-campo('abre2', campo('abre', 6))) * sinal, 3, 'Y')
                if campo('abre_z') is not None:
                    # Braços à frente que abrem na horizontal, como num voador.
                    de_lado = Matrix.Rotation(rad(campo('abre_z')) * sinal, 3, 'Z')
                    de_lado2 = Matrix.Rotation(rad(campo('abre_z2', campo('abre_z'))) * sinal, 3, 'Z')
                meio = ombro + de_lado @ Vector((0, -math.sin(rad(a1)), math.cos(rad(a1)))) * self.braco
                fim = meio + de_lado2 @ Vector((0, -math.sin(rad(a2)), math.cos(rad(a2)))) * self.ante
                dica = meio - (ombro + fim) / 2 if (meio - (ombro + fim) / 2).length > 0.02 else Vector((0, 1, 0))
            else:
                pulso = pega
                for _ in range(8):
                    meio, fim = dois_ossos(ombro, pulso, self.braco, self.ante, dica)
                    d = vetor(campo('dedos')) if campo('dedos') else (fim - meio).normalized()
                    dedos = (d - eixo * d.dot(eixo)).normalized()
                    normal = eixo.cross(dedos)
                    normal = -normal if normal.dot(palma) < 0 else normal
                    pulso = pega - dedos * fundo - normal * altura
                meio, fim = dois_ossos(ombro, pulso, self.braco, self.ante, dica)
            d = vetor(campo('dedos')) if campo('dedos') else (fim - meio).normalized()
            if campo('punho'):  # dobra o punho para o lado da palma, em graus
                d = Matrix.Rotation(rad(campo('punho')) * (1 if eixo.cross(d).dot(palma) > 0 else -1), 3, eixo) @ d
            dedos = (d - eixo * d.dot(eixo)).normalized()
            normal = eixo.cross(dedos)
            normal = -normal if normal.dot(palma) < 0 else normal
            u, v = (meio - ombro).normalized(), (fim - meio).normalized()
            u0 = (i['lowerarm_' + s] - i['upperarm_' + s]).normalized()
            v0 = (i['hand_' + s] - i['lowerarm_' + s]).normalized()
            dobra0 = u0.cross(v0).normalized()
            dobra = u.cross(v)
            dobra = dobra.normalized() if dobra.length > 0.02 else u.cross(-dica).normalized()
            por('upperarm_' + s, ombro, base(u, dobra) @ base(u0, dobra0).inverted())
            d0, n0 = self.mao0[s]
            mao = base(dedos, normal) @ base(d0, n0).inverted()
            # O antebraço reparte com a mão o giro do punho.
            reto = base(v, dobra) @ base(v0, dobra0).inverted()
            alvo = mao @ v0.orthogonal()
            atual = reto @ v0.orthogonal()
            alvo, atual = (alvo - v * alvo.dot(v)), (atual - v * atual.dot(v))
            torcao = math.atan2(v.dot(atual.cross(alvo)), atual.dot(alvo)) if alvo.length > 0.05 else 0
            por('lowerarm_' + s, meio, Matrix.Rotation(torcao * 0.6, 3, v) @ reto)
            por('hand_' + s, fim, mao)
            fecha = 6 if aberta else campo('fecha', 62)
            junta = normal.cross(dedos)
            for dedo in ('index', 'middle', 'ring', 'pinky'):
                for k in (1, 2, 3):
                    n = f'{dedo}_0{k}_{s}'
                    eixo0 = n0.cross((self.r[n] @ Vector((0, 1, 0)) - i[n]).normalized())
                    preso(n, Matrix.Rotation(rad(-fecha * (1, 1.15, 0.8)[k - 1]), 3, eixo0))
            for k in (1, 2, 3):
                n = f'thumb_0{k}_{s}'
                preso(n)
                if aberta:
                    continue
                # Na pegada, o polegar dá a volta na barra e fecha por cima do indicador.
                radial = junta if junta.dot(P[n].translation - fim) > 0 else -junta
                para_dedos, para_palma, para_fora = ((0.35, 0.8, 0.2), (0.85, 0.45, -0.2), (0.7, 0.05, -0.6))[k - 1]
                destino = (dedos * para_dedos + normal * para_palma + radial * para_fora).normalized()
                agora = (P[n].to_3x3() @ Vector((0, 1, 0))).normalized()
                P[n] = Matrix.Translation(P[n].translation) @ (agora.rotation_difference(destino).to_matrix() @ P[n].to_3x3()).to_4x4()
            pontos['pega_' + s], pontos['eixo_' + s] = fim + dedos * fundo + normal * altura, eixo
            if not campo('braco'):
                pontos['falta_mao_' + s] = (pontos['pega_' + s] - pega).length
            pontos['cotovelo_' + s], pontos['ombro_' + s], pontos['pulso_' + s] = meio, ombro, fim

            # ---- perna ----
            cabeca = P['pelvis'] @ self.r['pelvis'].inverted() @ i['thigh_' + s]
            abre = campo('abre_pe', 12)
            pitch = campo('pe_ang', 0)  # positivo levanta o calcanhar
            pe_rot = Matrix.Rotation(rad(abre * sinal), 3, 'Z') @ Matrix.Rotation(rad(pitch), 3, 'X')
            # Uma perna pode seguir ângulos enquanto a outra fica com o pé apoiado.
            perna = None if s == 'r' and 'pe_d' in q and 'perna_d' not in q else campo('perna')
            if perna:
                # Ângulos no plano do corpo: 180 = para baixo, 90 = para a frente. Abdução em graus.
                a1, a2 = perna
                lado = rad(campo('abducao', 4)) * sinal
                def direcao(a):
                    w = Vector((0, -math.sin(rad(a)), math.cos(rad(a))))
                    return Matrix.Rotation(-lado, 3, 'Y') @ w if not campo('abducao_z') else Matrix.Rotation(lado, 3, 'Z') @ w
                joelho = cabeca + direcao(a1) * self.coxa
                tornozelo = joelho + direcao(a2) * self.canela
                dica_j = None
            else:
                pe = vetor(campo('pe'))
                bola0 = Vector((0, -0.125, 0.008))
                giro_z = Matrix.Rotation(rad(abre * sinal), 3, 'Z')
                bola = pe + giro_z @ bola0
                alvo_t = bola + pe_rot @ (Vector((0, 0, 0.071)) - bola0)
                if campo('pe_calcanhar'):  # gira sobre o calcanhar em vez da ponta
                    alvo_t = pe + pe_rot @ Vector((0, 0, 0.071))
                dica_j = vetor(campo('joelho', (0.25, 1, 0)))
                joelho, tornozelo = dois_ossos(cabeca, alvo_t, self.coxa, self.canela, dica_j)
                pontos['falta_pe_' + s] = (tornozelo - alvo_t).length
            u, v = (joelho - cabeca).normalized(), (tornozelo - joelho).normalized()
            u0 = (i['calf_' + s] - i['thigh_' + s]).normalized()
            v0 = (i['foot_' + s] - i['calf_' + s]).normalized()
            dobra = v.cross(u)
            if dobra.length < 0.06:
                ref = dica_j if dica_j is not None else (bacia @ Vector((0, -1, 0)) if abs(u.dot(bacia @ Vector((0, -1, 0)))) < 0.95 else bacia @ -Z)
                dobra = ref.cross(u) if dica_j is not None else bacia @ X
            if dobra.dot(bacia @ X) < 0:
                dobra = -dobra
            por('thigh_' + s, cabeca, base(u, dobra) @ base(u0, X).inverted())
            canela = base(v, dobra) @ base(v0, X).inverted()
            por('calf_' + s, joelho, canela)
            if perna:
                pe_rot = canela @ Matrix.Rotation(rad(campo('ponta', 0)), 3, 'X')
            por('foot_' + s, tornozelo, pe_rot)
            preso('ball_' + s, Matrix.Rotation(rad(-max(0, pitch) * 0.9 if not perna else 0), 3, 'X'))
            pontos['joelho_' + s], pontos['tornozelo_' + s], pontos['quadril_' + s] = joelho, tornozelo, cabeca
            pontos['pe_' + s] = pe_rot
            # Meio da sola, para plataformas e pedais.
            pontos['sola_' + s] = tornozelo + pe_rot @ Vector((0, -0.05, -0.071))

        for n in self.ordem:
            pai = self.pai[n]
            local = P[n] if not pai else (P[pai] @ self.r[pai].inverted() @ self.r[n]).inverted() @ P[n]
            self.rig.pose.bones[n].matrix_basis = local if pai else self.r[n].inverted() @ P[n]
        pontos['P'] = P
        return pontos


# ---------------------------------------------------------------- peças

def _objeto(malha_op, nome, mat, chanfro=0.0, **k):
    malha_op(**k)
    o = bpy.context.object
    o.name = nome
    o.data.materials.append(mat)
    for f in o.data.polygons:
        f.use_smooth = True
    if chanfro:
        b = o.modifiers.new('chanfro', 'BEVEL')
        b.width, b.segments = chanfro, 4
    bpy.context.view_layer.objects.active = o
    o.modifiers.new('normais', 'WEIGHTED_NORMAL')
    return o


def aco():
    return cena.material('aco', cena.ACO, 0.35, 0.55)


def estofado():
    return cena.material('estofado', cena.ESTOFADO, 0.6)


def escuro():
    return cena.material('borracha', cena.BORRACHA, 0.55)


def anilha_mat():
    return cena.material('anilha', cena.ANILHA, 0.45)


def caixa(centro, tamanho, mat=None, rot=0, chanfro=0.02):
    """Caixa com o tamanho em (x, f, z) e inclinação em graus no plano de lado."""
    o = _objeto(bpy.ops.mesh.primitive_cube_add, 'caixa', mat or estofado(), size=1)
    o.scale = tamanho
    bpy.ops.object.transform_apply(scale=True, location=False, rotation=False)
    b = o.modifiers.new('chanfro', 'BEVEL')
    b.width, b.segments = min(chanfro, min(tamanho) / 2.1), 4
    o.location, o.rotation_euler = mundo(centro), (rad(rot), 0, 0)
    return o


def quadro():
    return cena.material('quadro', cena.QUADRO, 0.42, 0.25)


def perfil(a, b, lado=0.055, mat=None):
    """Perfil quadrado de aço pintado entre dois pontos: a estrutura dos aparelhos."""
    o = _objeto(bpy.ops.mesh.primitive_cube_add, 'perfil', mat or quadro(), size=1)
    o.scale = (lado, lado, 1)
    bpy.ops.object.transform_apply(scale=True, location=False, rotation=False)
    c = o.modifiers.new('chanfro', 'BEVEL')
    c.width, c.segments = lado * 0.16, 3
    esticar(o, mundo(a), mundo(b))
    return o


def disco(centro, raio, grossura, mat=None, eixo='x'):
    """Disco com o eixo em x, f ou z: roldanas e articulações."""
    o = _objeto(bpy.ops.mesh.primitive_cylinder_add, 'disco', mat or quadro(), radius=raio, depth=grossura, vertices=40)
    c = o.modifiers.new('chanfro', 'BEVEL')
    c.width, c.segments = min(grossura, raio) * 0.2, 3
    o.location = mundo(centro)
    o.rotation_euler = {'x': (0, rad(90), 0), 'f': (rad(90), 0, 0), 'z': (0, 0, 0)}[eixo]
    return o


def tubo(a, b, raio=0.025, mat=None):
    # Os tubos grossos são a estrutura do aparelho, feita em perfil.
    if mat is None and raio >= 0.022:
        return perfil(a, b, raio * 1.9)
    o = _objeto(bpy.ops.mesh.primitive_cylinder_add, 'tubo', mat or aco(), radius=raio, depth=1, vertices=32)
    esticar(o, mundo(a), mundo(b))
    return o


def esticar(o, a, b):
    """Leva um cilindro de altura 1 a ligar dois pontos do mundo."""
    v = b - a
    if v.length < 1e-5:
        v = Vector((0, 0, 1e-4))
    o.matrix_world = Matrix.LocRotScale((a + b) / 2, v.to_track_quat('Z', 'Y'), Vector((1, 1, max(v.length, 1e-4))))


def grupo(partes):
    """Junta peças feitas em volta da origem numa só, para mover junto."""
    pai = bpy.data.objects.new('grupo', None)
    bpy.context.collection.objects.link(pai)
    for o in partes:
        o.parent = pai
    return pai


def _anilha(x, raio, grossura, mat=None):
    if raio >= 0.1:
        return _anilha_grande(x, raio, grossura, mat)
    o = _objeto(bpy.ops.mesh.primitive_cylinder_add, 'anilha', mat or anilha_mat(), radius=raio, depth=grossura, vertices=64)
    o.rotation_euler, o.location = (0, rad(90), 0), (x, 0, 0)
    b = o.modifiers.new('chanfro', 'BEVEL')
    b.width, b.segments = grossura * 0.28, 4
    return o


def _anilha_grande(x, raio, grossura, mat=None):
    """Anilha torneada: aro alto, miolo rebaixado e cubo no centro."""
    g = grossura / 2
    corte = [(0.017, g * 0.9), (raio * 0.24, g * 0.9), (raio * 0.29, g * 0.42), (raio * 0.72, g * 0.42), (raio * 0.79, g),
             (raio * 0.96, g), (raio, g * 0.72)]
    corte += [(r, -e) for r, e in reversed(corte)]
    n, m = 64, len(corte)
    vs = [(e, r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n) for r, e in corte]
    fs = [(k * m + j, k * m + (j + 1) % m, ((k + 1) % n) * m + (j + 1) % m, ((k + 1) % n) * m + j) for k in range(n) for j in range(m)]
    malha = bpy.data.meshes.new('anilha')
    malha.from_pydata(vs, [], fs)
    bm = bmesh.new()
    bm.from_mesh(malha)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(malha)
    bm.free()
    o = bpy.data.objects.new('anilha', malha)
    bpy.context.collection.objects.link(o)
    malha.materials.append(mat or anilha_mat())
    for f in malha.polygons:
        f.use_smooth = True
    b = o.modifiers.new('chanfro', 'BEVEL')
    b.width, b.segments, b.limit_method, b.angle_limit = grossura * 0.08, 2, 'ANGLE', rad(25)
    o.modifiers.new('normais', 'WEIGHTED_NORMAL')
    o.location = (x, 0, 0)
    return o


def barra(raio=0.2, comprimento=1.5, anilhas=1):
    """Barra ao longo de x, com anilhas dos dois lados."""
    p = [tubo((-comprimento / 2, 0, 0), (comprimento / 2, 0, 0), 0.0145)]
    for s in (-1, 1):
        for k in range(anilhas):
            p.append(_anilha(s * (comprimento / 2 - 0.14 + 0.055 * k), raio * (1 - 0.22 * k), 0.05))
        p.append(_anilha(s * (comprimento / 2 - 0.185), 0.032, 0.03, aco()))
        p.append(tubo((s * (comprimento / 2 - 0.17), 0, 0), (s * (comprimento / 2 + 0.02), 0, 0), 0.02, aco()))
    return grupo(p)


def tubo_solto(comprimento, raio=0.015):
    """Barra lisa ao longo de x, para prender nas mãos."""
    return grupo([tubo((-comprimento / 2, 0, 0), (comprimento / 2, 0, 0), raio)])


def halter(raio=0.058):
    p = [tubo((-0.09, 0, 0), (0.09, 0, 0), 0.0155)]
    for s in (-1, 1):
        p.append(_anilha(s * 0.088, raio, 0.05))
        p.append(_anilha(s * 0.13, raio * 0.82, 0.035))
    return grupo(p)


def pes(f, largura=0.2):
    perfil((-largura, f, 0.028), (largura, f, 0.028), 0.05)
    for s in (-1, 1):
        caixa((s * largura, f, 0.028), (0.05, 0.062, 0.056), escuro(), chanfro=0.01)


# ---------------------------------------------------------------- ligações com o corpo

def nas_maos(o, ajuste=(0, 0, 0)):
    """Barra presa às duas mãos."""
    def f(p):
        a, b = p['pega_r'], p['pega_l']
        x = (b - a).normalized()
        o.matrix_world = Matrix.Translation((a + b) / 2 + mundo(ajuste)) @ base(X.cross(x) if abs(x.dot(X)) < 0.99 else Vector((0, 1, 0)), x).to_4x4()
    return f


def na_mao(o, s='l'):
    """Halter preso a uma das mãos, alinhado com a pegada."""
    def f(p):
        x = p['eixo_' + s].normalized()
        y = Vector((0, 1, 0)) if abs(x.y) < 0.9 else Z
        o.matrix_world = Matrix.Translation(p['pega_' + s]) @ base(y - x * y.dot(x), x).to_4x4()
    return f


def halteres():
    return [na_mao(halter(), 'l'), na_mao(halter(), 'r')]


def liga(o, de, ate):
    """Cabo ou haste entre dois pontos. Cada ponto é (x, f, z) ou uma função da pose."""
    def f(p):
        a, b = [(v(p) if callable(v) else mundo(v)) for v in (de, ate)]
        esticar(o, a, b)
    return f


def cabo(de, ate, raio=0.005):
    o = tubo((0, 0, 0), (0, 0, 1), raio, cena.material('cabo', '#C9BEDA', 0.4))
    o.name = 'cabo'
    return liga(o, de, ate)


def ponto(nome, desvio=(0, 0, 0)):
    return lambda p: p[nome] + mundo(desvio)


def meio(desvio=(0, 0, 0)):
    return lambda p: (p['pega_l'] + p['pega_r']) / 2 + mundo(desvio)


def _acompanha(o, onde):
    def f(p):
        o.location = onde(p)
    return f


def barra_no_quadril():
    b = grupo([barra(), tubo((-0.19, 0, 0), (0.19, 0, 0), 0.043, estofado())])

    def f(p):
        b.matrix_world = Matrix.Translation(p['quadril'] + p['bacia'] @ mundo((0, 0.21, 0.03 + 0.05 * (1 - p['t']))))
    return f


def com_tronco(o, desvio):
    """Peça que anda com o tronco, medida a partir do quadril no corpo em pé."""
    def f(p):
        o.matrix_world = Matrix.Translation(p['quadril']) @ p['peito'].to_4x4() @ Matrix.Translation(mundo(desvio))
    return f


def caneleira(s='l'):
    o = _objeto(bpy.ops.mesh.primitive_cylinder_add, 'caneleira', escuro(), radius=0.052, depth=0.07, vertices=32)

    def f(p):
        a, b = p['joelho_' + s], p['tornozelo_' + s]
        v = (a - b).normalized()
        o.matrix_world = Matrix.LocRotScale(b + v * 0.06, v.to_track_quat('Z', 'Y'), None)
    return f


def pegadores(lados='lr'):
    """Um pegador curto em cada mão."""
    r = []
    for s in lados:
        o = grupo([tubo((-0.07, 0, 0), (0.07, 0, 0), 0.018, anilha_mat())])
        r.append(na_mao(o, s))
    return r


def corda(origem):
    """Corda da polia: um nó no meio e uma ponta em cada mão."""
    no = lambda p: (p['pega_l'] + p['pega_r']) / 2 + (mundo(origem) - (p['pega_l'] + p['pega_r']) / 2).normalized() * 0.16
    preto = cena.material('corda', '#C9BEDA', 0.7)
    return [cabo(origem, no)] + [liga(tubo((0, 0, 0), (0, 0, 1), 0.012, preto), no, ponto('pega_' + s)) for s in 'lr']


def monta(*partes):
    """Junta as peças que se mexem e ignora as paradas."""
    r = []
    for x in partes:
        if callable(x):
            r.append(x)
        elif isinstance(x, list):
            r += x
    return r


# ---------------------------------------------------------------- aparelhos com jeito próprio

def halter_no_meio(em_pe=False):
    """Um halter seguro pelas duas mãos. em_pe deixa o halter na vertical."""
    h = halter(0.07)

    def f(p):
        c = (p['pega_l'] + p['pega_r']) / 2
        if em_pe:
            x = Z
        else:
            x = p['eixo_l'].normalized()
        y = Vector((0, 1, 0)) if abs(x.y) < 0.9 else Z
        h.matrix_world = Matrix.Translation(c) @ base(y - x * y.dot(x), x).to_4x4()
    return f


def disco_nas_maos():
    """Anilha de frente para a pessoa, segura pelas bordas."""
    o = grupo([_anilha(0, 0.15, 0.045)])

    def f(p):
        v = (p['pega_l'] - p['pega_r']).normalized()
        o.matrix_world = Matrix.Translation((p['pega_l'] + p['pega_r']) / 2) @ base(v, v.cross(Z)).to_4x4()
    return f
