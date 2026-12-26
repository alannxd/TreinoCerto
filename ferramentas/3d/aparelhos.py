"""Aparelhos de academia: estrutura em perfil, pilha de pesos que sobe, roldanas e alavancas que giram em eixo fixo.

Medidas em (x, f, z), como em motor.py. As peças que se mexem são funções que recebem os pontos da pose.
p['t'] vai de 0, pose inicial, a 1, pose final.
"""
import math

import bpy
from mathutils import Matrix, Vector

import motor
from motor import (
    X, _acompanha, _anilha, aco, anilha_mat, base, cabo, caixa, disco, escuro, esticar, estofado, grupo, liga, mundo, pegadores, perfil, pes,
    ponto, quadro, rad, tubo,
)


# ---------------------------------------------------------------- giro em torno de um eixo

def girado(p, pivo, graus, eixo='x'):
    """Ponto (x, f, z) girado. Eixo x: positivo leva para a frente o que está embaixo. Eixo z: positivo abre para o lado."""
    x, f, z = p
    a = rad(graus)
    if eixo == 'x':
        df, dz = f - pivo[0], z - pivo[1]
        return (x, pivo[0] + df * math.cos(a) - dz * math.sin(a), pivo[1] + df * math.sin(a) + dz * math.cos(a))
    dx, df = x - pivo[0], f - pivo[1]
    return (pivo[0] + dx * math.cos(a) + df * math.sin(a), pivo[1] - dx * math.sin(a) + df * math.cos(a), z)


def arco(mao, pivo, graus, eixo='x', **_):
    """Caminho da mão presa a uma alavanca que gira em pivo."""
    return lambda t: {'mao': girado(mao, pivo, graus * t, eixo)}


def giro(partes, pivo, graus, eixo='x', sinal=1):
    """Peças montadas na posição inicial, que giram em torno do pivô."""
    g = grupo(partes)
    c = mundo((0, pivo[0], pivo[1])) if eixo == 'x' else mundo((pivo[0] * sinal, pivo[1], 0))

    def f(p):
        a = rad(graus * p['t'])
        r = Matrix.Rotation(-a, 4, 'X') if eixo == 'x' else Matrix.Rotation(a * sinal, 4, 'Z')
        g.matrix_world = Matrix.Translation(c) @ r @ Matrix.Translation(-c)
    return f


def pendular(mao, pivo, graus, x=0.43, pega='x', eixo=True):
    """Par de alavancas do eixo até as mãos. pega: 'x' para barra de lado, 'f' para pegada neutra, 'z' para neutra em pé."""
    r = []
    mx, mf, mz = mao
    for s in (-1, 1):
        frente = 0.1 if pega == 'f' else 0
        fim = (s * x, mf + frente, mz + (0.1 if pega == 'z' else 0))
        partes = [perfil((s * x, *pivo), fim, 0.05), disco((s * x, *pivo), 0.07, 0.06)]
        if pega == 'z':
            partes += [tubo(fim, (s * mx, mf, mz + 0.1), 0.016, aco()), tubo((s * mx, mf, mz + 0.11), (s * mx, mf, mz - 0.075), 0.017, anilha_mat())]
        elif pega == 'x':
            partes += [tubo(fim, (s * (mx - 0.075), mf, mz), 0.017, anilha_mat())]
        else:
            partes += [tubo(fim, (s * mx, mf + frente, mz), 0.016, aco()),
                       tubo((s * mx, mf + frente, mz), (s * mx, mf - 0.075, mz), 0.017, anilha_mat())]
        r.append(giro(partes, pivo, graus))
    if eixo:
        tubo((-x, *pivo), (x, *pivo), 0.02, aco())
    return r


# ---------------------------------------------------------------- pesos, colunas e roldanas

def fora(funcao):
    """Peças grandes, que podem sair um pouco do quadro para a pessoa não encolher."""
    def f(*a, **k):
        antes = set(bpy.data.objects)
        r = funcao(*a, **k)
        for o in set(bpy.data.objects) - antes:
            o['fora'] = True
        return r
    return f


def roldana(c, ao_lado=False):
    """Roldana com suporte, centrada em c."""
    eixo = 'f' if ao_lado else 'x'
    disco(c, 0.052, 0.022, escuro(), eixo)
    disco(c, 0.016, 0.05, aco(), eixo)
    caixa((c[0], c[1], c[2] + 0.03), (0.075, 0.045, 0.07) if ao_lado else (0.045, 0.075, 0.07), quadro(), chanfro=0.008)


@fora
def pilha(f, x=0, altura=1.65, ao_lado=False, curso=0.2):
    """Torre com pilha de pesos. As placas escolhidas sobem com o movimento."""
    def pt(u, d, z):
        return (x + d, f + u, z) if ao_lado else (x + u, f + d, z)

    for s in (-1, 1):
        perfil(pt(s * 0.2, 0, 0), pt(s * 0.2, 0, altura), 0.05)
        perfil(pt(s * 0.2, -0.24, 0.025), pt(s * 0.2, 0.24, 0.025), 0.05)
        tubo(pt(s * 0.085, 0, 0.06), pt(s * 0.085, 0, altura), 0.009, aco())
    perfil(pt(-0.2, 0, altura), pt(0.2, 0, altura), 0.06)
    perfil(pt(-0.2, 0, 0.06), pt(0.2, 0, 0.06), 0.06)
    lado = (0.13, 0.31, 0.042) if ao_lado else (0.31, 0.13, 0.042)
    soltas = []
    for k in range(12):
        o = caixa(pt(0, 0, 0.12 + k * 0.047), lado, escuro(), chanfro=0.006)
        if k > 5:
            soltas.append(o)
    topo, pino = 0.12 + 11 * 0.047, 0.12 + 6 * 0.047
    soltas.append(tubo(pt(0, 0, topo), pt(0, 0, topo + 0.16), 0.014, aco()))
    soltas += [tubo(pt(0, d * 0.06, pino), pt(0, d * 0.1, pino), 0.012, anilha_mat()) for d in (-1, 1)]
    g = grupo(soltas)
    fio = cabo(lambda p: mundo(pt(0, 0, topo + 0.16 + curso * p['t'])), pt(0, 0, altura))

    def anda(p):
        g.location = (0, 0, curso * p['t'])
    return [anda, fio]


@fora
def estacao(f, braco=0.6, altura=2.1, x=0):
    """Polia alta: torre em f e braço por cima da pessoa. O cabo sai de (x, f - braco, altura - 0.12)."""
    r = pilha(f, x, altura)
    perfil((x, f + 0.02, altura), (x, f - braco - 0.03, altura), 0.06)
    perfil((x, f, altura - 0.28), (x, f - 0.26, altura - 0.02), 0.04)
    roldana((x, f - braco, altura - 0.08))
    return r


@fora
def polia(f, z, x=0, altura=2.1, ao_lado=False, sentido=-1):
    """Torre com carrinho na altura z. O cabo sai a 0.11 m da torre, no sentido dado."""
    r = pilha(f, x, altura, ao_lado)
    if ao_lado:
        caixa((x + sentido * 0.05, f, z), (0.06, 0.44, 0.1), quadro(), chanfro=0.01)
        roldana((x + sentido * 0.11, f, z), True)
    else:
        caixa((x, f + sentido * 0.05, z), (0.44, 0.06, 0.1), quadro(), chanfro=0.01)
        roldana((x, f + sentido * 0.11, z))
    return r


# ---------------------------------------------------------------- assentos

def almofada(centro, tamanho, rot=0, para=(0, 0, 1), bracos=False):
    """Estofado sobre uma chapa, com o lado macio voltado para a pessoa.

    gerar.py ajusta a distância na direção para, até o estofado tocar no corpo.
    """
    o = caixa(centro, tamanho, estofado(), rot, chanfro=0.03)
    o['apoio'] = mundo(para).normalized()[:]
    o['bracos'] = bracos  # apoia os braços, e não o tronco e as pernas
    o['macio'] = True
    menor = min(range(3), key=lambda i: tamanho[i])
    chapa = [v - 0.05 for v in tamanho]
    chapa[menor] = 0.02
    b = caixa(Vector(centro) - Vector(para).normalized() * (tamanho[menor] / 2 + 0.004), chapa, escuro(), rot, chanfro=0.006)
    bpy.context.view_layer.update()
    b.parent = o
    b.matrix_parent_inverse = o.matrix_world.inverted()
    return o


def macia(centro, tamanho, rot=0):
    """Estofado de peça que se mexe: não recebe ajuste automático."""
    o = caixa(centro, tamanho, estofado(), rot, chanfro=0.03)
    o['macio'] = True
    return o


def cadeira(assento=0.49, encosto=None, f=0, altura=0.62, largura=0.36, base_f=(-0.34, 0.4)):
    """Assento com o topo em assento. encosto é a inclinação para trás em graus."""
    perfil((0, f + base_f[0], 0.04), (0, f + base_f[1], 0.04), 0.07)
    pes(f + base_f[0], 0.27)
    pes(f + base_f[1], 0.1)
    perfil((0, f + 0.02, 0.05), (0, f + 0.02, assento - 0.09), 0.07)
    caixa((0, f + 0.02, 0.2), (0.095, 0.095, 0.13), escuro(), chanfro=0.012)
    almofada((0, f + 0.04, assento - 0.04), (largura, 0.4, 0.08))
    if encosto is not None:
        a, b = rad(encosto), Vector((0, f - 0.145, assento + 0.03))
        n = Vector((0, math.cos(a), math.sin(a)))
        c = b + Vector((0, -math.sin(a), math.cos(a))) * (altura / 2) - n * 0.04
        almofada(c, (0.32, 0.08, altura), -encosto, n)
        tras = c - n * 0.1
        perfil((0, f - 0.28, 0.05), tras, 0.055)
        perfil(tras, c - n * 0.05, 0.05)


def cavaletes(f, z=1.0, x=0.5):
    """Suportes que guardam a barra, com ganchos virados para a frente."""
    for s in (-1, 1):
        perfil((s * x, f, 0), (s * x, f, z), 0.055)
        perfil((s * x, f - 0.2, 0.025), (s * x, f + 0.32, 0.025), 0.05)
        caixa((s * x, f + 0.045, z - 0.07), (0.05, 0.09, 0.03), escuro(), chanfro=0.008)
        caixa((s * x, f + 0.085, z - 0.045), (0.05, 0.02, 0.07), escuro(), chanfro=0.008)
    perfil((-x, f, 0.22), (x, f, 0.22), 0.05)


def banco_reto(f, altura=0.44, comprimento=1.2, largura=0.29, suporte=None):
    """Banco reto centrado em f. suporte é a posição dos cavaletes."""
    almofada((0, f, altura - 0.04), (largura, comprimento, 0.08))
    for d in (-1, 1):
        g = f + d * comprimento * 0.36
        perfil((0, g, 0.04), (0, g, altura - 0.09), 0.06)
        pes(g, 0.24 if d < 0 else 0.14)
    perfil((0, f - comprimento * 0.36, 0.05), (0, f + comprimento * 0.36, 0.05), 0.06)
    if suporte is not None:
        cavaletes(suporte)


def banco_regulavel(encosto=32, assento=0.45, suporte=None):
    """Banco inclinado. encosto é o ângulo com o chão."""
    almofada((0, 0.07, assento - 0.04), (0.3, 0.34, 0.08), -4)
    a = rad(encosto)
    ao_longo, n = Vector((0, -math.cos(a), math.sin(a))), Vector((0, math.sin(a), math.cos(a)))
    c = Vector((0, -0.12, assento - 0.02)) + ao_longo * 0.43
    almofada(c, (0.3, 0.84, 0.08), encosto, n)
    perfil((0, -0.72, 0.04), (0, 0.24, 0.04), 0.07)
    pes(-0.72, 0.26)
    pes(0.24, 0.12)
    perfil((0, 0.02, 0.05), (0, 0.02, assento - 0.09), 0.06)
    perfil((0, -0.5, 0.05), c - n * 0.07, 0.05)
    caixa((0, -0.5, 0.07), (0.1, 0.2, 0.06), escuro(), chanfro=0.01)
    if suporte is not None:
        cavaletes(suporte, 1.25)


def banco_de_lado(f, altura=0.42, meia=0.5, apoia=True):
    """Banco atravessado na frente ou atrás da pessoa."""
    o = almofada((0, f, altura - 0.04), (meia * 2, 0.32, 0.08))
    if not apoia:
        del o['apoio']
    for s in (-1, 1):
        perfil((s * meia * 0.72, f, 0.04), (s * meia * 0.72, f, altura - 0.09), 0.06)
        perfil((s * meia * 0.72, f - 0.2, 0.025), (s * meia * 0.72, f + 0.2, 0.025), 0.05)
    perfil((-meia * 0.72, f, 0.06), (meia * 0.72, f, 0.06), 0.05)


# ---------------------------------------------------------------- estruturas

@fora
def smith(f, z=2.05, x=0.62):
    """Gaiola do smith: colunas atrás, guias e ganchos. A barra corre nas guias, em f."""
    for s in (-1, 1):
        perfil((s * x, f - 0.1, 0), (s * x, f - 0.1, z), 0.06)
        tubo((s * x, f, 0.06), (s * x, f, z), 0.014, aco())
        perfil((s * x, f - 0.45, 0.03), (s * x, f + 0.55, 0.03), 0.06)
        for k in range(8):
            tubo((s * x, f - 0.07, 0.5 + k * 0.18), (s * x, f - 0.035, 0.5 + k * 0.18), 0.011, escuro())
        caixa((s * x, f - 0.05, z), (0.07, 0.16, 0.07), quadro(), chanfro=0.01)
    perfil((-x, f - 0.1, z), (x, f - 0.1, z), 0.06)
    perfil((-x, f - 0.42, 0.05), (x, f - 0.42, 0.05), 0.05)


def barra_smith(raio=0.18):
    """Barra com os carrinhos que correm nas guias e as anilhas por fora."""
    p = [tubo((-0.86, 0, 0), (0.86, 0, 0), 0.0145, aco())]
    for s in (-1, 1):
        p.append(caixa((s * 0.62, 0, 0), (0.05, 0.07, 0.13), escuro(), chanfro=0.01))
        p.append(_anilha(s * 0.73, raio, 0.05))
    return grupo(p)


@fora
def portico(f=0, z=2.12, largura=0.62):
    """Barra alta presa em duas colunas."""
    for s in (-1, 1):
        perfil((s * largura, f, 0), (s * largura, f, z + 0.03), 0.07)
        perfil((s * largura, f - 0.42, 0.03), (s * largura, f + 0.42, 0.03), 0.06)
        perfil((s * largura, f - 0.3, 0.05), (s * largura, f, min(0.45, z * 0.5)), 0.045)
        caixa((s * largura, f, z), (0.09, 0.09, 0.09), escuro(), chanfro=0.012)
    tubo((-largura, f, z), (largura, f, z), 0.017, aco())


def peck(torre_f, pivo=(0.19, 0.0), z=1.64):
    """Voador: torre, viga e eixos verticais por cima dos ombros."""
    s = 1 if torre_f > 0 else -1
    r = pilha(torre_f, altura=z + 0.06)
    perfil((0, torre_f, z + 0.06), (0, pivo[1], z + 0.06), 0.07)
    perfil((-pivo[0] - 0.04, pivo[1], z + 0.06), (pivo[0] + 0.04, pivo[1], z + 0.06), 0.07)
    perfil((0, torre_f, z - 0.3), (0, torre_f - s * 0.3, z + 0.04), 0.045)
    return r


def braco_peck(mao, pivo, graus, z=1.64, **_):
    """Braços do voador: saem do eixo, descem ao lado e terminam no pegador vertical."""
    r = []
    x, f, zm = mao
    for s in (-1, 1):
        partes = [disco((s * pivo[0], pivo[1], z), 0.05, 0.06, None, 'z'), perfil((s * pivo[0], pivo[1], z), (s * x, f, z), 0.05),
                  perfil((s * x, f, z + 0.025), (s * x, f, zm + 0.11), 0.045),
                  tubo((s * x, f, zm + 0.12), (s * x, f, zm - 0.09), 0.017, anilha_mat())]
        r.append(giro(partes, pivo, graus, 'z', s))
    return r


# ---------------------------------------------------------------- peças que seguem o corpo

def haste(lado=0.045):
    """Perfil de um metro, para esticar entre dois pontos a cada quadro."""
    return perfil((0, 0, 0), (0, 0, 1), lado)


def alavanca_do_cotovelo(x=0.34):
    """Alavanca que gira no eixo do cotovelo e termina na barra das mãos. Para scott e tríceps na máquina."""
    def em(nome, s):
        return lambda p: Vector((x * s, p[nome].y, p[nome].z))
    r = []
    for l, s in (('l', 1), ('r', -1)):
        r += [liga(haste(0.04), em('cotovelo_' + l, s), em('pega_' + l, s)), _acompanha(disco((0, 0, 0), 0.065, 0.05), em('cotovelo_' + l, s))]
    return r + [liga(tubo((0, 0, 0), (0, 0, 1), 0.017, anilha_mat()), em('pega_l', -1), em('pega_l', 1))]


def rolo_na_perna(lado, ao_longo=0.88, x=0.27, pernas='lr', distancia=0.098):
    """Rolo na canela, preso a uma alavanca que gira no eixo do joelho. lado: 1 na frente, -1 atrás."""
    def soma(p, n):
        return sum((p[n + s] for s in pernas), Vector()) / len(pernas)
    duas = len(pernas) == 2
    meia, largo = (0.2, x) if duas else (0.09, 0.17)
    o = tubo((-meia, 0, 0), (meia, 0, 0), 0.05, estofado())
    o['macio'] = True
    eixo_rolo = tubo((0, 0, 0), (0, 0, 1), 0.016, aco())
    bracos = [(s, haste(0.04), disco((0, 0, 0), 0.08, 0.05)) for s in ((-1, 1) if duas else (1,))]

    def f(p):
        a, b = soma(p, 'joelho_'), soma(p, 'tornozelo_')
        v = (b - a).normalized()
        c = a + (b - a) * ao_longo + v.cross(X).normalized() * lado * -distancia
        esticar(o, c - X * meia, c + X * meia)
        esticar(eixo_rolo, c - X * (largo if duas else meia), c + X * largo)
        for s, h, d in bracos:
            eixo = Vector((c.x + s * largo, a.y, a.z))
            esticar(h, eixo, c + X * s * largo)
            d.location = eixo
    return f


def no_peito(partes):
    """Peças que acompanham o alto do tronco, medidas no corpo em pé."""
    g = grupo(partes)

    def f(p):
        g.matrix_world = p['solto'].copy()
    return f


def anilha_em(c, raio, grossura=0.05):
    o = _anilha(c[0], raio, grossura)
    o.location = mundo(c)
    return o


# ---------------------------------------------------------------- máquinas completas

RAMPA = 43.0


def leg_press(ponta=False):
    """Leg press inclinado: banco reclinado, trilhos e carrinho que segue os pés."""
    almofada((0, 0.04, 0.28), (0.44, 0.32, 0.08), -6, (0, -0.1, 1))
    a = rad(52)
    n = Vector((0, math.cos(a), math.sin(a)))
    c = Vector((0, -0.12, 0.36)) + Vector((0, -math.sin(a), math.cos(a))) * 0.38 - n * 0.04
    almofada(c, (0.44, 0.08, 0.8), -52, n)
    perfil((0, -0.62, 0.05), c - n * 0.07, 0.06)
    perfil((0, -0.75, 0.04), (0, 1.55, 0.04), 0.08)
    perfil((0, 0.04, 0.05), (0, 0.04, 0.22), 0.07)
    pes(-0.75, 0.4)
    pes(1.55, 0.42)
    g43, lx = rad(RAMPA), 0.38
    d = Vector((0, math.cos(g43), math.sin(g43)))
    for s in (-1, 1):
        inicio = Vector((s * lx, 0.45, 0.14))
        fim = inicio + d * 1.5
        tubo(inicio, fim, 0.02, aco())
        perfil((s * lx, fim.y - 0.03, 0.03), (s * lx, fim.y - 0.03, fim.z), 0.06)
        perfil((s * lx, 0.45, 0.04), inicio, 0.05)
        tubo((s * 0.32, -0.04, 0.3), (s * 0.32, 0.16, 0.33), 0.016, anilha_mat())
        tubo((s * 0.2, 0.02, 0.24), (s * 0.32, 0.02, 0.3), 0.016, aco())
    perfil((-lx, fim.y - 0.03, fim.z), (lx, fim.y - 0.03, fim.z), 0.06)
    perfil((-lx, 0.45, 0.05), (lx, 0.45, 0.05), 0.05)
    partes = [caixa((0, 0, 0), (0.6, 0.05, 0.5), escuro())]
    for k in (-2, -1, 0, 1, 2):
        partes.append(caixa((0, -0.027, k * 0.085), (0.52, 0.008, 0.02), quadro(), chanfro=0.003))
    for s in (-1, 1):
        partes += [tubo((s * 0.28, 0.07, -0.08), (s * 0.64, 0.07, -0.08), 0.02, aco()), anilha_em((s * 0.5, 0.07, -0.08), 0.19),
                   anilha_em((s * 0.56, 0.07, -0.08), 0.19), perfil((s * 0.25, 0.05, -0.22), (s * 0.25, 0.05, 0.22), 0.05)]
    g = grupo(partes)
    # Montada em pé, de frente para a pessoa. Girada, fica de través nos trilhos.
    r = Matrix.Rotation(-g43, 4, 'X')
    acima = -0.12 if ponta else 0.0

    def f(p):
        if ponta:
            s = (p['P']['ball_l'].translation + p['P']['ball_r'].translation) / 2
        else:
            s = (p['sola_l'] + p['sola_r']) / 2
        s.x = 0
        g.matrix_world = Matrix.Translation(s) @ r @ Matrix.Translation(mundo((0, 0.066 if ponta else 0.029, acima)))
    return f


def leg_press_horizontal():
    """Banco que corre em trilhos, de frente para uma plataforma fixa."""
    r = pilha(-1.05, altura=1.5, curso=0.22)
    perfil((0, -1.05, 0.05), (0, 0.95, 0.05), 0.08)
    pes(0.95, 0.36)
    for s in (-1, 1):
        tubo((s * 0.12, -0.9, 0.22), (s * 0.12, 0.42, 0.22), 0.018, aco())
        perfil((s * 0.12, 0.42, 0.05), (s * 0.12, 0.42, 0.23), 0.045)
        perfil((s * 0.12, -0.9, 0.05), (s * 0.12, -0.9, 0.23), 0.045)
        perfil((s * 0.2, 0.99, 0.05), (s * 0.2, 0.99, 0.95), 0.06)
    caixa((0, 0.945, 0.68), (0.62, 0.04, 0.56), escuro())
    for k in range(5):
        caixa((0, 0.922, 0.5 + k * 0.09), (0.54, 0.008, 0.02), quadro(), chanfro=0.003)
    a = rad(28)
    n = Vector((0, math.cos(a), math.sin(a)))
    c = Vector((0, -0.165, 0.43)) + Vector((0, -math.sin(a), math.cos(a))) * 0.36 - n * 0.045
    partes = [macia((0, 0.03, 0.315), (0.4, 0.38, 0.08)), macia(c, (0.36, 0.08, 0.78), -28), perfil((0, -0.2, 0.27), c - n * 0.05, 0.06),
              caixa((0, 0.0, 0.255), (0.3, 0.5, 0.05), quadro(), chanfro=0.01)]
    for s in (-1, 1):
        partes += [perfil((s * 0.19, 0.03, 0.29), (s * 0.29, 0.03, 0.36), 0.03), tubo((s * 0.29, -0.06, 0.37), (s * 0.29, 0.12, 0.37), 0.017, anilha_mat())]
    g = grupo(partes)

    def corre(p):
        g.location = (0, p['quadril'].y, 0)
    return r + [corre]


def hack():
    """Agachamento hack: trilhos inclinados, carrinho com encosto e ombreiras, e plataforma."""
    a = rad(28)
    sobe = Vector((0, -math.sin(a), math.cos(a)))
    for s in (-1, 1):
        x = Vector((s * 0.35, 0, 0))
        pe = Vector((0, 0.18, 0.1)) + x
        alto = pe + sobe * 2.0
        tubo(pe, alto, 0.021, aco())
        perfil((s * 0.35, alto.y, 0), alto, 0.06)
        perfil((s * 0.35, alto.y - 0.1, 0.03), (s * 0.35, 0.78, 0.03), 0.06)
    perfil((-0.35, alto.y, alto.z), (0.35, alto.y, alto.z), 0.06)
    perfil((-0.35, alto.y, 0.05), (0.35, alto.y, 0.05), 0.05)
    caixa((0, 0.5, 0.113), (0.62, 0.5, 0.04), escuro(), rot=14)
    for k in range(5):
        caixa((0, 0.34 + k * 0.08, 0.095 + k * 0.0199), (0.54, 0.02, 0.008), quadro(), rot=14, chanfro=0.003)
    # Medidas a partir do quadril, no corpo em pé: o carrinho anda com o tronco.
    pecas = [macia((0, -0.175, 0.2), (0.34, 0.08, 0.86)), caixa((0, -0.225, 0.2), (0.3, 0.02, 0.8), escuro())]
    for s in (-1, 1):
        pecas += [macia((s * 0.14, -0.02, 0.58), (0.1, 0.26, 0.08)), perfil((s * 0.14, -0.2, 0.58), (s * 0.14, 0.02, 0.63), 0.035),
                  tubo((s * 0.23, 0.12, 0.64), (s * 0.23, 0.12, 0.48), 0.016, anilha_mat()), tubo((s * 0.14, 0.02, 0.63), (s * 0.23, 0.12, 0.64), 0.014, aco()),
                  perfil((s * 0.35, -0.22, -0.15), (s * 0.35, -0.22, 0.55), 0.05), anilha_em((s * 0.46, -0.22, 0.05), 0.17)]
    pecas += [perfil((-0.35, -0.25, z), (0.35, -0.25, z), 0.045) for z in (-0.1, 0.5)]
    pecas.append(tubo((-0.53, -0.22, 0.05), (0.53, -0.22, 0.05), 0.018, aco()))
    return motor.com_tronco(grupo(pecas), (0, 0, 0))


def ombreiras():
    """Panturrilha em pé: ombreiras que sobem com os ombros, presas ao carrinho da torre."""
    r = pilha(0.78, altura=1.95, curso=0.12)
    pecas = []
    for s in (-1, 1):
        pecas += [macia((s * 0.145, 0.02, 0.58), (0.11, 0.3, 0.08)), perfil((s * 0.145, 0.02, 0.635), (s * 0.145, 0.26, 0.635), 0.04),
                  tubo((s * 0.26, 0.17, 0.5), (s * 0.26, 0.3, 0.5), 0.016, anilha_mat()), tubo((s * 0.26, 0.3, 0.5), (s * 0.145, 0.26, 0.635), 0.014, aco())]
    pecas += [perfil((-0.165, 0.26, 0.635), (0.165, 0.26, 0.635), 0.045), perfil((0, 0.26, 0.635), (0, 0.74, 0.635), 0.055),
              caixa((0, 0.74, 0.635), (0.44, 0.07, 0.12), escuro(), chanfro=0.012)]
    return r + [motor.com_tronco(grupo(pecas), (0, 0, 0))]


def graviton(joelhos_f=0.02, altura=1.35, torre_f=0.75):
    """Plataforma que ajuda a subir: apoio dos joelhos preso ao carrinho da torre da frente."""
    r = pilha(torre_f, altura=altura, curso=-0.2)
    partes = [macia((0, 0, 0), (0.42, 0.3, 0.08)), caixa((0, 0, -0.05), (0.38, 0.26, 0.02), escuro(), chanfro=0.006),
              perfil((0, 0, -0.085), (0, torre_f - joelhos_f - 0.04, -0.085), 0.06),
              caixa((0, torre_f - joelhos_f - 0.05, -0.085), (0.44, 0.06, 0.14), escuro(), chanfro=0.012)]
    g = grupo(partes)

    def f(p):
        g.location = mundo((0, joelhos_f, (p['joelho_l'].z + p['joelho_r'].z) / 2 - 0.095))
    return r + [f]


def adutora(lado):
    """Adutora (-1, apoio por dentro) e abdutora (1, por fora): alavancas que abrem embaixo do assento."""
    cadeira(encosto=8, altura=0.7)
    r = pilha(-0.78, altura=1.45)
    perfil((-0.1, 0.24, 0.31), (0.1, 0.24, 0.31), 0.05)
    perfil((0, 0.02, 0.31), (0, 0.24, 0.31), 0.05)
    for l, s in (('l', 1), ('r', -1)):
        tubo((s * 0.34, -0.16, 0.55), (s * 0.34, 0.03, 0.55), 0.017, anilha_mat())
        tubo((s * 0.15, -0.08, 0.41), (s * 0.34, -0.08, 0.55), 0.015, aco())
        disco((s * 0.09, 0.24, 0.35), 0.045, 0.05, None, 'z')
        almo, braco, desce = macia((0, 0, 0), (0.06, 0.2, 0.15)), haste(0.045), haste(0.035)
        pedal = caixa((0, 0, 0), (0.11, 0.2, 0.025), escuro(), chanfro=0.008)

        def f(p, l=l, s=s, almo=almo, braco=braco, desce=desce, pedal=pedal):
            j, t = p['joelho_' + l], p['tornozelo_' + l]
            coxa = (j - p['quadril_' + l]).normalized()
            para_fora = Vector((s, 0, 0))
            para_fora = (para_fora - coxa * coxa.dot(para_fora)).normalized()
            c = j - coxa * 0.07 + para_fora * lado * 0.108
            almo.matrix_world = Matrix.Translation(c) @ base(coxa, para_fora).to_4x4()
            ponta = c + para_fora * lado * 0.045 + Vector((0, 0, -0.1))
            esticar(braco, mundo((s * 0.09, 0.24, 0.35)), ponta)
            sola = p['sola_' + l]
            pedal.matrix_world = Matrix.Translation(sola + p['pe_' + l] @ Vector((0, 0, -0.012))) @ p['pe_' + l].to_4x4()
            esticar(desce, ponta, sola + p['pe_' + l] @ Vector((s * lado * 0.045, 0.06, -0.02)))
        r.append(f)
    return r


def panturrilha_sentada():
    """Panturrilha sentado: apoio sobre os joelhos, preso a uma alavanca com anilhas."""
    cadeira(0.47, base_f=(-0.25, 0.3))
    caixa((0, 0.625, 0.047), (0.52, 0.2, 0.094), escuro(), chanfro=0.012)
    perfil((0, 0.3, 0.04), (0, 1.1, 0.04), 0.07)
    pes(1.1, 0.27)
    perfil((0, 1.02, 0.05), (0, 1.02, 0.62), 0.06)
    disco((0, 1.02, 0.62), 0.06, 0.09)

    def alto(x):
        return lambda p: Vector((x, p['joelho_l'].y + 0.05, p['joelho_l'].z + 0.18))
    r = [_acompanha(macia((0, 0, 0), (0.17, 0.2, 0.08)), lambda p, l=l: p['joelho_' + l] + mundo((0, -0.055, 0.125))) for l in 'lr']
    r += [liga(haste(0.045), alto(-0.2), alto(0.2)), liga(haste(0.055), (0, 1.02, 0.62), alto(0))]
    placa = grupo([_anilha(s * 0.09, 0.15, 0.05) for s in (-1, 1)] + [tubo((-0.15, 0, 0), (0.15, 0, 0), 0.016, aco())])
    return r + [_acompanha(placa, lambda p: mundo((0, 1.02, 0.62)).lerp(alto(0)(p), 0.36) + Vector((0, 0, 0.03)))]


def cavalinho(mao, pivo, graus):
    """Barra da remada cavalinho: gira no chão, atrás da pessoa, com anilhas na ponta."""
    mx, mf, mz = mao
    d = (Vector((0, mf, mz)) - Vector((0, *pivo))).normalized()
    ponta = Vector((0, mf, mz)) + d * 0.42
    partes = [perfil((0, *pivo), Vector((0, mf, mz)) + d * 0.2, 0.05), tubo(Vector((0, mf, mz)) + d * 0.2, ponta, 0.022, aco())]
    for k in (0.27, 0.33):
        o = _anilha(0, 0.17, 0.05)
        o.matrix_world = Matrix.Translation(mundo(Vector((0, mf, mz)) + d * k)) @ base(X, mundo(d)).to_4x4()
        partes.append(o)
    partes.append(tubo((-mx, mf, mz), (mx, mf, mz), 0.015, aco()))
    for s in (-1, 1):
        partes.append(tubo((s * mx, mf - 0.075, mz), (s * mx, mf + 0.075, mz), 0.017, anilha_mat()))
    caixa((0, pivo[0], 0.03), (0.3, 0.3, 0.05), escuro(), chanfro=0.01)
    disco((0, *pivo), 0.06, 0.09)
    return giro(partes, pivo, graus)


def barra_de_puxada():
    """Barra longa com as pontas dobradas para baixo e o gancho no meio."""
    p = [tubo((-0.36, 0, 0), (0.36, 0, 0), 0.015, aco()), tubo((0, 0, 0), (0, 0, 0.07), 0.012, aco())]
    for s in (-1, 1):
        p += [tubo((s * 0.36, 0, 0), (s * 0.58, 0, -0.07), 0.015, aco()), tubo((s * 0.42, 0, -0.019), (s * 0.57, 0, -0.067), 0.019, escuro())]
    return grupo(p)


def punhos_do_banco(z=0.44):
    """Pegadores ao lado do assento, onde as mãos estão."""
    r = pegadores()
    for l, s in (('l', 1), ('r', -1)):
        r.append(liga(tubo((0, 0, 0), (0, 0, 1), 0.014, aco()), (s * 0.15, 0.0, z), ponto('pega_' + l, (0, 0, -0.005))))
    return r


def alavanca_abdominal():
    """Abdominal na máquina: rolos no peito e pegadores, presos a um braço que acompanha o tronco."""
    partes = [tubo((-0.2, 0.215, 1.3), (0.2, 0.215, 1.3), 0.05, estofado()), tubo((-0.4, 0.215, 1.3), (0.4, 0.215, 1.3), 0.016, aco())]
    partes[0]['macio'] = True
    for s in (-1, 1):
        partes += [perfil((s * 0.4, 0.215, 1.3), (s * 0.4, 0.33, 1.5), 0.04), tubo((s * 0.4, 0.33, 1.5), (s * 0.23, 0.33, 1.5), 0.016, aco()),
                   tubo((s * 0.23, 0.34, 1.5), (s * 0.23, 0.16, 1.5), 0.017, anilha_mat())]
    r = [no_peito(partes)]
    for s in (-1, 1):
        eixo = (s * 0.4, -0.02, 0.86)
        perfil((s * 0.4, -0.75, 0.86), eixo, 0.05)
        disco(eixo, 0.08, 0.06)
        r.append(liga(haste(0.045), eixo, lambda p, s=s: p['solto'] @ mundo((s * 0.4, 0.215, 1.3))))
    perfil((-0.4, -0.75, 0.86), (0.4, -0.75, 0.86), 0.05)
    return r


def alavanca_lateral():
    """Elevação lateral: estofados por fora dos braços, que giram no eixo dos ombros."""
    perfil((-0.24, -0.5, 1.07), (0.24, -0.5, 1.07), 0.06)
    r = []
    tras = Vector((0, 0.24, 0))
    for l, s in (('l', 1), ('r', -1)):
        perfil((s * 0.2, -0.5, 1.07), (s * 0.2, -0.27, 1.07), 0.05)
        almo, braco, cruza, pega = macia((0, 0, 0), (0.06, 0.15, 0.17)), haste(0.045), haste(0.035), tubo((0, 0, 0), (0, 0, 1), 0.015, aco())
        roda = disco((0, 0, 0), 0.075, 0.05, None, 'f')

        def f(p, l=l, s=s, almo=almo, braco=braco, cruza=cruza, pega=pega, roda=roda):
            o, c = p['ombro_' + l], p['cotovelo_' + l]
            u = (c - o).normalized()
            u = Vector((u.x, 0, u.z)).normalized()
            n = Vector((-u.z * s, 0, u.x * s))
            q = o + u * 0.21 + n * 0.093
            almo.matrix_world = Matrix.Translation(q) @ Matrix((n, Vector((0, 1, 0)), n.cross(Vector((0, 1, 0))))).transposed().to_4x4()
            fim = Vector((q.x, 0, q.z)) + n * 0.03 + Vector((0, o.y, 0)) + tras
            esticar(braco, o + tras, fim)
            esticar(cruza, fim, q + n * 0.035)
            esticar(pega, q + n * 0.035, p['pega_' + l] + n * 0.055)
            roda.location = o + tras
        r.append(f)
    return r + pegadores()


def rolo_na_coxa(x=0.3):
    """Glúteo na máquina: rolo atrás da coxa, preso a uma alavanca que gira no eixo do quadril."""
    o = tubo((-0.1, 0, 0), (0.1, 0, 0), 0.055, estofado())
    o['macio'] = True
    eixo_rolo, braco, roda = tubo((0, 0, 0), (0, 0, 1), 0.017, aco()), haste(0.05), disco((0, 0, 0), 0.1, 0.06)

    def f(p):
        a, b = p['quadril_l'], p['joelho_l']
        v = (b - a).normalized()
        c = a + (b - a) * 0.86 + v.cross(X).normalized() * 0.118
        lateral = Vector((x + 0.04, 0, 0))
        esticar(o, c - X * 0.09, c + X * 0.09)
        esticar(eixo_rolo, c, Vector((lateral.x, c.y, c.z)))
        eixo = Vector((lateral.x, a.y, a.z))
        esticar(braco, eixo, Vector((lateral.x, c.y, c.z)))
        roda.location = eixo
    return f


def prensa_do_quadril():
    """Elevação pélvica na máquina: rolo sobre o quadril, com braços que giram no chão, à frente dos pés."""
    pivo = (0.72, 0.09)
    perfil((-0.42, *pivo), (0.42, *pivo), 0.05)
    for s in (-1, 1):
        perfil((s * 0.42, -0.72, 0.03), (s * 0.42, 0.85, 0.03), 0.055)
        disco((s * 0.42, *pivo), 0.07, 0.07)
    o = tubo((-0.2, 0, 0), (0.2, 0, 0), 0.055, estofado())
    o['macio'] = True
    partes = [o, tubo((-0.6, 0, 0), (0.6, 0, 0), 0.017, aco())]
    for s in (-1, 1):
        partes += [_anilha(s * 0.5, 0.19, 0.05), _anilha(s * 0.555, 0.19, 0.05)]
    g = grupo(partes)

    def onde(x):
        return lambda p: p['quadril'] + p['bacia'] @ mundo((0, 0.225, 0.03 + 0.07 * (1 - p['t']))) + X * x
    return [_acompanha(g, onde(0))] + [liga(haste(0.05), (s * 0.42, *pivo), onde(s * 0.42)) for s in (-1, 1)]


def rolo_nas_costas():
    """Lombar na máquina: rolo atrás dos ombros, com braços que giram no eixo do quadril."""
    o = tubo((-0.2, -0.2, 1.29), (0.2, -0.2, 1.29), 0.055, estofado())
    o['macio'] = True
    r = [no_peito([o, tubo((-0.32, -0.2, 1.29), (0.32, -0.2, 1.29), 0.016, aco())])]
    perfil((-0.32, -0.9, 0.62), (0.32, -0.9, 0.62), 0.05)
    for s in (-1, 1):
        eixo = (s * 0.32, 0, 0.62)
        perfil((s * 0.32, -0.9, 0.62), eixo, 0.05)
        disco(eixo, 0.09, 0.06)
        r.append(liga(haste(0.05), eixo, lambda p, s=s: p['solto'] @ mundo((s * 0.32, -0.2, 1.29))))
    return r


def giro_do_peito():
    """Rotação de tronco: rolos no peito e pegadores, pendurados num eixo por cima da cabeça."""
    perfil((0, -0.62, 1.72), (0, 0, 1.72), 0.07)
    disco((0, 0, 1.67), 0.075, 0.06, None, 'z')
    partes = [perfil((0, 0, 1.97), (0, 0.36, 1.97), 0.05), perfil((0, 0.36, 1.985), (0, 0.36, 1.2), 0.05), perfil((-0.25, 0.36, 1.3), (0.25, 0.36, 1.3), 0.045)]
    for s in (-1, 1):
        rolo = tubo((s * 0.12, 0.215, 1.18), (s * 0.12, 0.215, 1.36), 0.048, estofado())
        rolo['macio'] = True
        partes += [rolo, tubo((s * 0.12, 0.36, 1.3), (s * 0.12, 0.215, 1.3), 0.014, aco()), tubo((s * 0.25, 0.36, 1.3), (s * 0.25, 0.27, 1.3), 0.015, aco()),
                   tubo((s * 0.25, 0.27, 1.305), (s * 0.25, 0.27, 1.1), 0.017, anilha_mat())]
    return no_peito(partes)


def cadeira_romana():
    """Apoio para elevação de joelhos: encosto, apoios de antebraço e degraus."""
    almofada((0, -0.16, 1.22), (0.3, 0.08, 0.62), 0, (0, 1, 0))
    for s in (-1, 1):
        perfil((s * 0.27, -0.3, 0), (s * 0.27, -0.3, 1.5), 0.06)
        perfil((s * 0.27, -0.45, 0.03), (s * 0.27, 0.5, 0.03), 0.06)
        perfil((s * 0.27, -0.3, 1.05), (s * 0.27, 0.3, 1.05), 0.055)
        perfil((s * 0.27, -0.3, 0.72), (s * 0.27, 0.1, 1.03), 0.045)
        almofada((s * 0.27, 0.09, 1.11), (0.12, 0.34, 0.07), bracos=True)
        tubo((s * 0.27, 0.28, 1.05), (s * 0.27, 0.28, 1.29), 0.017, anilha_mat())
        caixa((s * 0.27, 0.16, 0.22), (0.12, 0.2, 0.03), escuro(), chanfro=0.008)
        perfil((s * 0.27, 0.16, 0.03), (s * 0.27, 0.16, 0.21), 0.045)
    perfil((-0.27, -0.3, 1.5), (0.27, -0.3, 1.5), 0.06)
    perfil((-0.27, -0.3, 1.0), (0.27, -0.3, 1.0), 0.05)
    perfil((-0.27, -0.42, 0.05), (0.27, -0.42, 0.05), 0.05)
