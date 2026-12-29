"""Pose inicial, pose final, aparelhos e câmera de cada exercício.

vista: 0 = de frente, 90 = do lado esquerdo da pessoa, 180 = de costas.
"""
from aparelhos import *
from motor import *

EX = {}


def ex(nome, primario, secundario, vista, inicio, fim, pecas=None, sobe=12, **extra):
    # O que só aparece na pose final parte do valor neutro ou do lado esquerdo.
    inicio = dict(inicio)
    for k, v in fim.items():
        if k not in inicio:
            if k.endswith('_d') and k[:-2] in inicio:
                inicio[k] = inicio[k[:-2]]
            else:
                inicio[k] = 0 if isinstance(v, (int, float)) and not isinstance(v, bool) else v
    completo = dict(inicio)
    completo.update(fim)
    EX[nome] = dict(primario=primario.split(), secundario=secundario.split(), vista=vista, sobe=sobe, inicio=inicio,
                    fim=completo, pecas=pecas or (lambda: []), **extra)


EM_PE = dict(quadril=(0, 0, 0.925), tronco=0, pe=(0.14, 0, 0))
NEUTRA = dict(pega=(0, 1, 0), palma=(-1, 0, 0))
NEUTRA_EM_PE = dict(pega=(0, 0, 1), palma=(-1, 0, 0))  # pegador vertical, para quando o antebraço aponta para a frente
SUPINADA = dict(pega=(1, 0, 0), palma=(0, 1, 0))
PRONADA = dict(pega=(1, 0, 0), palma=(0, -1, 0))
LADO = dict(EM_PE, braco=(180, 176), **NEUTRA)
DEITADO = dict(quadril=(0, 0, 0.55), tronco=-90, pe=(0.25, 0.42, 0), abre_pe=14)
INCLINADO = dict(quadril=(0, 0, 0.56), tronco=-58, pe=(0.22, 0.42, 0))
SENTADO = dict(quadril=(0, 0, 0.6), tronco=-6, pe=(0.16, 0.42, 0))
CHAO = dict(quadril=(0, 0, 0.115), tronco=-90)
QUATRO = dict(quadril=(0, 0, 0.475), tronco=80, cabeca=-20, perna=(180, 270), ponta=70, abducao=3,
              mao=(0.2, 0.46, 0.008), mao_aberta=True, dedos=(0, 1, 0), palma=(0, 0, -1), cotovelo=(0.3, -1, 0))
NAS_COSTAS = dict(mao=(0.42, -0.125, 1.43), mao_no_tronco=True, palma=(0, 1, -0.3), cotovelo=(0.35, -0.5, -1), dica_no_tronco=True)
AO_LADO_DO_CORPO = dict(mao=(0.26, 0.05, 0.012), mao_aberta=True, dedos=(0.1, 1, 0), palma=(0, 0, -1), cotovelo=(1, 0, 0.4))


def maquina(torre_f, mao, pivo, graus, x=0.43, pega='x', altura=1.6, curso=0.2, vao=False):
    """Torre de pesos com duas alavancas que giram em pivo. vao deixa livre o meio do eixo."""
    lado = -1 if torre_f > 0 else 1
    r = pilha(torre_f, altura=max(altura, pivo[1]), curso=curso)
    g, largo = torre_f + lado * 0.05, x + 0.08
    perfil((-largo, g, pivo[1]), (largo, g, pivo[1]), 0.06)
    for s in (-1, 1):
        perfil((s * largo, g, pivo[1]), (s * largo, pivo[0], pivo[1]), 0.06)
    if vao:  # o eixo passaria por dentro da pessoa
        for s in (-1, 1):
            tubo((s * (x - 0.04), *pivo), (s * largo, *pivo), 0.02, aco())
    else:
        tubo((-largo, *pivo), (largo, *pivo), 0.02, aco())
    return r + pendular(mao, pivo, graus, x, pega, eixo=False)


def torres_dos_lados(z):
    r = []
    for l, s in (('l', 1), ('r', -1)):
        r += polia(0, z, x=s * 1.3, ao_lado=True, sentido=-s) + [cabo((s * 1.17, 0, z), ponto('pega_' + l))]
    return r + pegadores()


def poste(x, f, z=1.35):
    """Coluna para se apoiar."""
    tubo((x, f, 0.04), (x, f, z), 0.018, aco())
    disco((x, f, 0.02), 0.16, 0.035, escuro(), 'z')


def passo(f, x=0, altura=0.1, tamanho=(0.6, 0.3)):
    caixa((x, f, altura / 2), (tamanho[0], tamanho[1], altura), escuro())


# ================================================================ PEITO
ex('supino_reto_barra', 'peito', 'triceps ombros', 62,
   dict(DEITADO, mao=(0.36, -0.43, 1.08), palma=(0, 1, 0), cotovelo=(1, 0.5, -0.5), escapula=-8), dict(mao=(0.36, -0.31, 0.72)),
   lambda: monta(banco_reto(-0.22, suporte=-0.68), nas_maos(barra(0.2, 1.45))), 16)
ex('supino_reto_halter', 'peito', 'triceps ombros', 58,
   dict(DEITADO, mao=(0.2, -0.43, 1.1), palma=(0, 1, 0), cotovelo=(1, 0.5, -0.5), escapula=-8), dict(mao=(0.38, -0.33, 0.75)),
   lambda: monta(banco_reto(-0.22), halteres()), 18)
ex('supino_inclinado_halter', 'peito', 'triceps ombros', 52,
   dict(INCLINADO, mao=(0.2, -0.33, 1.34), palma=(0, 1, 0), cotovelo=(1, 0.3, -0.7), escapula=-8), dict(mao=(0.38, -0.2, 0.98)),
   lambda: monta(banco_regulavel(), halteres()), 14)
ex('supino_inclinado_barra', 'peito', 'triceps ombros', 58,
   dict(INCLINADO, mao=(0.35, -0.33, 1.32), palma=(0, 1, 0), cotovelo=(1, 0.3, -0.7), escapula=-8), dict(mao=(0.35, -0.2, 0.95)),
   lambda: monta(banco_regulavel(suporte=-0.68), nas_maos(barra(0.2, 1.45))), 14)
FLEXAO = dict(quadril=(0, 0.825, 0.41), tronco=71, cabeca=-14, pe=(0.1, -0.125, 0), pe_ang=72, abre_pe=0, mao=(0.3, 1.27, 0.008),
              mao_aberta=True, dedos=(0.05, 1, 0), palma=(0, 0, -1), cotovelo=(0.8, -1, 0.2))
ex('flexao_bracos', 'peito', 'triceps ombros core', 55, FLEXAO, dict(quadril=(0, 0.85, 0.235), tronco=83.5), sobe=14)
ex('crucifixo_halter', 'peito', '', 40,
   dict(DEITADO, braco=(4, -4), abre=-6, abre2=2, pega=(0, 1, 0), palma=(-1, 0, 0), escapula=-6),
   dict(abre=-84, abre2=-62, palma=(0, 0, 1)), lambda: monta(banco_reto(-0.22), halteres()), 20)
SUPINO_M = dict(mao=(0.29, 0.18, 0.94), pivo=(0.35, 1.75), graus=24)
ex('supino_maquina', 'peito', 'triceps ombros', 48,
   dict(SENTADO, mao=(0.3, 0.2, 0.93), palma=(0, 0.4, -1), cotovelo=(1, -0.8, -0.3), escapula=-8), dict(escapula=2),
   lambda: monta(cadeira(encosto=6), maquina(-0.72, **SUPINO_M)), guia=arco(**SUPINO_M))
VOADOR = dict(mao=(0.19 + 0.56 * 0.978, 0.56 * 0.208, 1.1), pivo=(0.19, 0.0), graus=-70, eixo='z')
ex('voador', 'peito', '', 25,
   dict(SENTADO, mao=(0.7, 0.1, 1.1), cotovelo=(0.6, -1, -0.5), pega=(0, 0, 1), palma=(0, 1, 0), escapula=-10), dict(palma=(-1, 0.2, 0), escapula=6),
   lambda: monta(cadeira(encosto=6), peck(-0.7), braco_peck(**VOADOR)), 14, guia=arco(**VOADOR))
ex('crossover', 'peito', '', 18,
   dict(EM_PE, quadril=(0, 0.02, 0.9), tronco=8, pe=(0.12, 0.18, 0), pe_d=(0.12, -0.18, 0), pe_ang_d=18,
        mao=(0.72, 0.1, 1.38), cotovelo=(0.6, -1, 0.2), pega=(0, 1, 0.3), palma=(-1, 0, -0.6)),
   dict(mao=(0.05, 0.42, 0.98), cotovelo=(1, -0.2, 0.3), escapula=8), lambda: monta(torres_dos_lados(1.95)), 10)
ex('flexao_joelhos', 'peito', 'triceps ombros', 55,
   dict(FLEXAO, quadril=(0, 0.425, 0.335), tronco=60, pe=(0.1, 0, 0), perna=(242, 295), ponta=50, mao=(0.3, 0.88, 0.008)),
   dict(quadril=(0, 0.45, 0.2), tronco=79, perna=(261, 300)), lambda: monta(caixa((0, 0.02, 0.012), (0.5, 0.3, 0.024))), 14)
ex('supino_declinado_barra', 'peito', 'triceps ombros', 62,
   dict(DEITADO, quadril=(0, 0, 0.72), tronco=-108, perna=(66, 172), abducao=9, mao=(0.36, -0.4, 1.14), palma=(0, 1, 0.3),
        cotovelo=(1, 0.5, -0.5), escapula=-8), dict(mao=(0.36, -0.24, 0.82)),
   lambda: monta(almofada((0, -0.27, 0.51), (0.28, 0.85, 0.08), -17, (0, -0.31, 0.95)), tubo((0, -0.5, 0.03), (0, -0.5, 0.4), 0.03),
                 tubo((0, 0.1, 0.03), (0, 0.1, 0.58), 0.03), tubo((0, -0.6, 0.03), (0, 0.45, 0.03), 0.03), pes(-0.6), pes(0.45),
                 tubo((0, 0.1, 0.58), (0, 0.295, 0.705), 0.025), tubo((-0.24, 0.295, 0.705), (0.24, 0.295, 0.705), 0.05, estofado()),
                 nas_maos(barra(0.2, 1.45))), 14)
ex('crucifixo_inclinado_halter', 'peito', '', 35,
   dict(INCLINADO, braco=(20, 14), abre=-6, abre2=2, pega=(0, 1, 0), palma=(-1, 0, 0), escapula=-6),
   dict(braco=(30, 14), abre=-82, abre2=-60, palma=(0, 0.3, 1)), lambda: monta(banco_regulavel(), halteres()), 14)
ex('crossover_baixo', 'peito', 'ombros', 18,
   dict(EM_PE, quadril=(0, 0.02, 0.9), tronco=2, pe=(0.12, 0.18, 0), pe_d=(0.12, -0.18, 0), pe_ang_d=18,
        mao=(0.52, 0.06, 0.92), cotovelo=(0.6, -1, 0), pega=(1, 0, 0), palma=(0, 1, 0.3)),
   dict(mao=(0.09, 0.46, 1.36), palma=(0, 0, 1), cotovelo=(1, -0.2, -0.6), escapula=6), lambda: monta(torres_dos_lados(0.2)), 10)
ex('flexao_inclinada', 'peito', 'triceps ombros core', 60,
   dict(FLEXAO, quadril=(0, 0.72, 0.62), tronco=54, mao=(0.28, 1.08, 0.448)), dict(quadril=(0, 0.785, 0.46), tronco=65, mao=(0.28, 1.08, 0.448)),
   lambda: monta(banco_de_lado(1.14, 0.44, 0.45, apoia=False)), 12)
ex('supino_smith', 'peito', 'triceps ombros', 58,
   dict(DEITADO, mao=(0.36, -0.36, 1.07), palma=(0, 1, 0), cotovelo=(1, 0.5, -0.5), escapula=-8), dict(mao=(0.36, -0.36, 0.73)),
   lambda: monta(banco_reto(-0.22), smith(-0.36, 1.75), nas_maos(barra_smith())), 14)

# ================================================================ COSTAS
BARRA_FIXA = dict(quadril=(0, 0, 1.085), tronco=2, perna=(172, 236), ponta=30, mao=(0.36, 0.02, 2.12), palma=(0, 1, 0),
                  cotovelo=(1, 0.1, -1), encolher=8)
ex('barra_fixa', 'costas', 'biceps', 150, BARRA_FIXA,
   dict(quadril=(0, -0.1, 1.45), tronco=-8, cabeca=-8, encolher=-6, escapula=-10), lambda: monta(portico(0.02)), 6)
PUXADA = dict(quadril=(0, 0, 0.6), tronco=-2, pe=(0.16, 0.42, 0), encolher=6)


def apoio_das_coxas(torre_f=0.95):
    tubo((-0.24, 0.3, 0.765), (0.24, 0.3, 0.765), 0.055, estofado())
    tubo((-0.27, 0.3, 0.765), (0.27, 0.3, 0.765), 0.016, aco())
    perfil((0, 0.3, 0.8), (0, torre_f, 0.8), 0.05)


def puxador():
    cadeira(base_f=(-0.3, 0.2))
    apoio_das_coxas()
    return estacao(0.95, 0.85) + [cabo((0, 0.1, 1.97), meio())]


ex('puxada_frente', 'costas', 'biceps', 145, dict(PUXADA, mao=(0.44, 0.1, 1.55), palma=(0, 1, 0), cotovelo=(0.9, 0.1, -1)),
   dict(tronco=-14, mao=(0.42, 0.11, 1.17), encolher=-6, escapula=-10), lambda: monta(puxador(), nas_maos(barra_de_puxada())))
ex('puxada_triangulo', 'costas', 'biceps', 140, dict(PUXADA, mao=(0.055, 0.12, 1.61), cotovelo=(0.8, 0.4, -1), **NEUTRA),
   dict(tronco=-16, mao=(0.055, 0.12, 1.13), encolher=-6, escapula=-10), lambda: monta(puxador(), pegadores()))
ex('puxada_supinada', 'costas', 'biceps', 145, dict(PUXADA, mao=(0.19, 0.1, 1.61), pega=(1, 0, 0), palma=(0, -1, 0), cotovelo=(0.4, 0.8, -1)),
   dict(tronco=-14, mao=(0.19, 0.11, 1.14), encolher=-6, escapula=-10), lambda: monta(puxador(), nas_maos(tubo_solto(0.62))))
CURVADO = dict(quadril=(0, -0.2, 0.83), tronco=52, cabeca=-25, pe=(0.14, 0, 0), escapula=8)
ex('remada_curvada_barra', 'costas', 'biceps posterior lombar', 128,
   dict(CURVADO, mao=(0.27, 0.14, 0.52), palma=(0, -1, 0), cotovelo=(0.6, -1, 0.6)), dict(mao=(0.27, 0.02, 0.825), escapula=-12),
   lambda: monta(nas_maos(barra())))
ex('remada_curvada_halter', 'costas', 'biceps lombar', 128, dict(CURVADO, mao=(0.27, 0.14, 0.53), cotovelo=(0.25, -1, 0.6), **NEUTRA),
   dict(mao=(0.32, -0.08, 0.86), escapula=-12), lambda: monta(halteres()))
ex('remada_halter', 'costas', 'biceps', 118,
   dict(quadril=(0, 0, 0.86), tronco=72, cabeca=-25, pe=(0.16, -0.06, 0), perna_d=(172, 272), ponta_d=75, abducao_d=2,
        mao=(0.26, 0.42, 0.43), mao_d=(0.16, 0.5, 0.458), mao_aberta_d=True, dedos_d=(0, 1, 0), pega_d=(1, 0, 0), palma_d=(0, 0, -1),
        cotovelo=(0.25, -1, 0.6), escapula=8, escapula_d=0, **NEUTRA), dict(mao=(0.29, 0.13, 0.82), escapula=-12),
   lambda: monta(tubo((-0.12, -0.12, 0.03), (-0.12, -0.12, 0.36), 0.03), tubo((-0.12, 0.62, 0.03), (-0.12, 0.62, 0.36), 0.03),
                 *[tubo((-0.36, f, 0.028), (0.0, f, 0.028), 0.026) for f in (-0.12, 0.62)], tubo((-0.12, -0.12, 0.05), (-0.12, 0.62, 0.05), 0.03),
                 almofada((-0.12, 0.25, 0.41), (0.28, 1.15, 0.08)), na_mao(halter(), 'l')), 14)
ex('remada_sentada_cabo', 'costas', 'biceps', 128,
   dict(quadril=(0, 0, 0.42), tronco=12, pe=(0.13, 0.72, 0.2), pe_ang=-52, pe_calcanhar=True, abre_pe=5, mao=(0.05, 0.57, 0.72),
        cotovelo=(0.4, -0.6, -1), escapula=10, **NEUTRA_EM_PE), dict(tronco=-4, mao=(0.05, 0.195, 0.64), escapula=-12),
   lambda: monta(almofada((0, -0.05, 0.27), (0.34, 0.62, 0.08)), perfil((0, -0.2, 0.04), (0, -0.2, 0.22), 0.06), perfil((0, -0.32, 0.05), (0, 1.25, 0.05), 0.08),
                 pes(-0.32, 0.26), polia(1.3, 0.62, altura=1.6), caixa((0, 0.89, 0.27), (0.46, 0.03, 0.3), escuro(), rot=-25), perfil((0, 0.92, 0.05), (0, 0.92, 0.22), 0.06),
                 cabo((0, 1.17, 0.62), meio()), pegadores()), 14)
REMADA_M = dict(mao=(0.2, 0.57, 1.0), pivo=(0.37, 1.7), graus=-34)
ex('remada_maquina', 'costas', 'biceps', 128,
   dict(quadril=(0, 0, 0.6), tronco=4, pe=(0.18, 0.42, 0), mao=(0.2, 0.6, 0.96), cotovelo=(0.4, -0.7, -0.7), escapula=12, **NEUTRA_EM_PE), dict(escapula=-12, pega=(0, 0.45, 0.89)),
   lambda: monta(cadeira(base_f=(-0.3, 0.3)), almofada((0, 0.23, 0.93), (0.24, 0.08, 0.36), 0, (0, -1, 0)), perfil((0, 0.28, 0.9), (0, 1.0, 0.75), 0.05),
                 maquina(1.05, x=0.37, pega='z', **REMADA_M)), guia=arco(**REMADA_M))
CAVALINHO = dict(mao=(0.1, 0.24, 0.55), pivo=(-1.1, 0.09), graus=9)
ex('remada_cavalinho', 'costas', 'biceps lombar', 118,
   dict(CURVADO, quadril=(0, -0.2, 0.86), tronco=48, pe=(0.24, 0, 0), abre_pe=18, mao=(0.1, 0.12, 0.53), cotovelo=(0.3, -1, 0.5), **NEUTRA), dict(escapula=-12),
   lambda: monta(cavalinho(**CAVALINHO)), guia=arco(**CAVALINHO))
ex('pulldown_braco_reto', 'costas', '', 132,
   dict(quadril=(0, -0.12, 0.9), tronco=24, cabeca=-12, pe=(0.14, 0, 0), mao=(0.22, 0.62, 1.42), palma=(0, 0, -1), cotovelo=(1, -0.4, 0.6)),
   dict(tronco=16, mao=(0.22, 0.17, 0.76), palma=(0, -1, 0)),
   lambda: monta(estacao(1.15, 0.45), cabo((0, 0.7, 1.97), meio()), nas_maos(tubo_solto(0.6))))
ex('remada_invertida', 'costas', 'biceps core', 118,
   dict(quadril=(0, 0, 0.33), tronco=-78, cabeca=10, pe=(0.1, 0.86, 0), pe_ang=-35, pe_calcanhar=True, abre_pe=6, mao=(0.32, -0.34, 0.98),
        palma=(0, 1, 0), cotovelo=(0.8, 0.4, -1), escapula=10), dict(quadril=(0, 0.08, 0.54), tronco=-66, escapula=-12),
   lambda: monta(portico(-0.34, 0.98, 0.7)), 10)
ex('remada_unilateral_cabo', 'costas', 'biceps', 128,
   dict(quadril=(0, 0, 0.8), tronco=14, pe=(0.14, -0.28, 0), pe_ang=16, pe_d=(0.14, 0.3, 0), mao=(0.16, 0.6, 1.04), cotovelo=(0.3, -1, -0.5),
        escapula=14, braco_d=(172, 160), torce=-8, **NEUTRA_EM_PE), dict(mao=(0.24, 0.06, 0.96), escapula=-12, torce=8),
   lambda: monta(polia(1.4, 1.0), cabo((0, 1.27, 1.0), ponto('pega_l')), pegadores('l')))
ex('remada_apoiada_halter', 'costas', 'biceps ombro_tras', 130,
   dict(quadril=(0, 0, 0.62), tronco=52, cabeca=-20, pe=(0.24, -0.28, 0), pe_ang=35, mao=(0.29, 0.42, 0.33), cotovelo=(0.35, -1, 0.6), escapula=10, **NEUTRA),
   dict(mao=(0.31, 0.2, 0.68), escapula=-12),
   lambda: monta(almofada((0, 0.36, 0.8), (0.27, 0.08, 0.56), 52, (0, -0.616, 0.788)), tubo((0, 0.46, 0.03), (0, 0.36, 0.64), 0.03),
                 tubo((0, -0.05, 0.035), (0, 0.8, 0.035), 0.032), pes(-0.05, 0.12), pes(0.8, 0.27), halteres()), 14)
ex('barra_fixa_supinada', 'costas biceps', '', 35, dict(BARRA_FIXA, mao=(0.17, 0.02, 2.12), palma=(0, -1, 0), cotovelo=(0.3, 0.9, -1)),
   dict(quadril=(0, -0.12, 1.47), tronco=-8, cabeca=-8, encolher=-6, escapula=-10), lambda: monta(portico(0.02)), 6)
ex('pullover_halter', 'costas', 'peito', 70,
   dict(DEITADO, mao=(0.045, -0.4, 1.07), pega=(0, 1, 0), palma=(-1, 0, 0), cotovelo=(1, 0.4, 0)),
   dict(mao=(0.045, -0.98, 0.72), pega=(0, 0, 1), palma=(-1, 0, 0)), lambda: monta(banco_reto(-0.22), halter_no_meio()), 12)

# ================================================================ OMBROS
ALTO = dict(mao=(0.34, 0.06, 1.18), palma=(0, 1, 0), cotovelo=(1, 0.3, -1))
ex('desenvolvimento_halter', 'ombros', 'triceps', 32, dict(SENTADO, **ALTO), dict(mao=(0.2, 0.0, 1.7), encolher=8),
   lambda: monta(cadeira(encosto=8, altura=0.7), halteres()))
ex('desenvolvimento_barra', 'ombros', 'triceps', 40, dict(EM_PE, mao=(0.27, 0.16, 1.42), palma=(0, 1, 0), cotovelo=(0.6, 0.6, -1), cabeca=-6),
   dict(mao=(0.27, 0.02, 2.0), encolher=8), lambda: monta(nas_maos(barra())), 8)
ex('elevacao_lateral', 'ombros', '', 18, dict(LADO, abre=17), dict(braco=(176, 168), abre=84, abre2=80, palma=(0, 0, -1)), halteres)
DESENV_M = dict(mao=(0.34, 0.08, 1.2), pivo=(-0.52, 1.36), graus=46)
ex('desenvolvimento_maquina', 'ombros', 'triceps', 38, dict(SENTADO, **ALTO), dict(encolher=8),
   lambda: monta(cadeira(encosto=8, altura=0.7), maquina(-0.78, x=0.45, **DESENV_M)), guia=arco(**DESENV_M))
INVERSO_M = dict(mao=(0.19 + 0.56 * 0.105, 0.56 * 0.995, 1.1), pivo=(0.19, 0.0), graus=80, eixo='z')
ex('crucifixo_inverso_maquina', 'ombro_tras', 'trapezio', 155,
   dict(quadril=(0, 0, 0.6), tronco=4, pe=(0.2, 0.42, 0), mao=(0.2, 0.5, 1.1), cotovelo=(1, -0.6, -0.1), pega=(0, 0, 1), palma=(-1, 0, 0), escapula=10),
   dict(palma=(0, 1, 0), escapula=-14),
   lambda: monta(cadeira(base_f=(-0.3, 0.3)), almofada((0, 0.24, 0.93), (0.24, 0.08, 0.4), 0, (0, -1, 0)), perfil((0, 0.29, 0.9), (0, 0.85, 0.85), 0.05),
                 peck(0.88), braco_peck(**INVERSO_M)), 14, guia=arco(**INVERSO_M))
ex('crucifixo_inverso_halter', 'ombro_tras', 'trapezio', 155,
   dict(quadril=(0, 0, 0.62), tronco=52, cabeca=-20, pe=(0.24, -0.28, 0), pe_ang=35, braco=(180, 172), abre=6, escapula=10, **NEUTRA),
   dict(abre=82, abre2=76, palma=(0, 0, -1), escapula=-14),
   lambda: monta(almofada((0, 0.36, 0.8), (0.27, 0.08, 0.56), 52, (0, -0.616, 0.788)), tubo((0, 0.46, 0.03), (0, 0.36, 0.64), 0.03),
                 tubo((0, -0.05, 0.035), (0, 0.8, 0.035), 0.032), pes(-0.05, 0.12), pes(0.8, 0.27), halteres()), 18)
ex('face_pull', 'ombro_tras', 'trapezio costas', 140,
   dict(EM_PE, tronco=-3, mao=(0.05, 0.6, 1.42), cotovelo=(1, 0, 0.2), pega=(0.3, 0, 1), palma=(-1, 0, 0), escapula=10),
   dict(tronco=-6, mao=(0.24, 0.17, 1.6), cotovelo=(1, -0.3, 0.1), palma=(-1, -0.7, 0), escapula=-14),
   lambda: monta(polia(1.35, 1.56), corda((0, 1.22, 1.56)))) 
ex('elevacao_frontal', 'ombros', '', 55, dict(EM_PE, braco=(160, 156), abre=3, **PRONADA), dict(braco=(94, 90), palma=(0, 0, -1)), halteres)
ex('flexao_pike', 'ombros', 'triceps', 70,
   dict(quadril=(0, 0.42, 0.86), tronco=136, cabeca=-8, pe=(0.12, -0.125, 0), pe_ang=48, abre_pe=0, mao=(0.26, 1.02, 0.008), mao_aberta=True,
        dedos=(0, 1, 0), palma=(0, 0, -1), cotovelo=(0.9, -0.5, 0.6), encolher=10),
   dict(quadril=(0, 0.5, 0.8), tronco=146), sobe=10)
ex('arnold_halter', 'ombros', 'triceps', 30,
   dict(SENTADO, mao=(0.15, 0.24, 1.12), palma=(0, -1, 0), pega=(1, 0, 0), cotovelo=(0.2, 0.6, -1)), dict(mao=(0.21, 0.0, 1.7), palma=(0, 1, 0), pega=(-1, 0, 0), cotovelo=(1, 0.2, -1), encolher=6),
   lambda: monta(cadeira(encosto=8, altura=0.7), halteres()))
ex('elevacao_lateral_cabo', 'ombros', '', 20,
   dict(EM_PE, mao=(0.05, 0.22, 0.86), pega=(0, 1, 0), palma=(-1, 0, 0), cotovelo=(1, -0.6, 0), mao_d=(0.19, 0.06, 0.98), mao_aberta_d=True, pega_d=(0, 0.3, 1),
        palma_d=(-1, 0, 0), cotovelo_d=(1, -0.6, 0)),
   dict(mao=(0.68, 0.3, 1.3), palma=(0, 0, -1)),
   lambda: monta(polia(0.3, 0.2, x=-0.95, ao_lado=True, sentido=1), cabo((-0.82, 0.3, 0.2), ponto('pega_l')), pegadores('l')), 10)

# ================================================================ BÍCEPS
ex('rosca_direta_barra', 'biceps', '', 38, dict(EM_PE, braco=(176, 154), abre=5, **SUPINADA), dict(braco=(174, 42), palma=(0, -1, 0.6)),
   lambda: monta(nas_maos(barra(0.13, 1.15))))
ex('rosca_alternada_halter', 'biceps', '', 28, dict(LADO, braco=(182, 170), braco_d=(182, 172), abre=15),
   dict(braco=(174, 42), pega=(1, 0, 0), palma=(0, -1, 0.4), pega_d=(0, 1, 0), palma_d=(-1, 0, 0)), halteres)
ex('rosca_martelo', 'biceps', 'antebraco', 38, dict(LADO, braco=(182, 170), abre=7), dict(braco=(174, 44), pega=(0, 0.5, 1)), halteres)
ex('rosca_cabo', 'biceps', '', 42, dict(EM_PE, braco=(182, 160), abre=4, **SUPINADA), dict(braco=(174, 42), palma=(0, -1, 0.6)),
   lambda: monta(polia(1.0, 0.18), cabo((0, 0.87, 0.18), meio()), nas_maos(tubo_solto(0.6))))
ex('rosca_scott_maquina', 'biceps', '', 55,
   dict(quadril=(0, 0, 0.6), tronco=14, pe=(0.18, 0.4, 0), braco=(128, 122), abre=2, pega=(1, 0, 0), palma=(0, 0, 1)),
   dict(braco=(128, 12), palma=(0, -1, 0.3)),
   lambda: monta(cadeira(base_f=(-0.3, 0.3)), almofada((0, 0.375, 0.8), (0.52, 0.3, 0.08), 38, (0, 0.616, 0.788), bracos=True), perfil((0, 0.44, 0.05), (0, 0.38, 0.74), 0.06),
                 perfil((0, 0.3, 0.04), (0, 0.95, 0.04), 0.07), pilha(0.95, altura=1.35), alavanca_do_cotovelo()))
ex('rosca_concentrada_halter', 'biceps', '', 20,
   dict(quadril=(0, 0, 0.56), tronco=42, cabeca=-5, pe=(0.36, 0.38, 0), joelho=(0.7, 1, 0), abre_pe=30, mao=(0.14, 0.42, 0.33), pega=(1, 0, 0), palma=(0, 1, 0),
        cotovelo=(0.15, 0.1, -1), mao_d=(0.27, 0.3, 0.62), mao_aberta_d=True, palma_d=(0, 0, -1), dedos_d=(0, 1, 0), cotovelo_d=(1, -0.5, 0.4)),
   dict(mao=(0.1, 0.44, 0.78), palma=(0, -1, 0.3)), lambda: monta(banco_reto(-0.05, comprimento=0.8), na_mao(halter(), 'l')))
ex('rosca_inclinada_halter', 'biceps', '', 50, dict(INCLINADO, tronco=-42, quadril=(0, 0.0, 0.57), braco=(186, 174), abre=25, **SUPINADA),
   dict(braco=(180, 46), palma=(0, -1, 0.6)), lambda: monta(banco_regulavel(48), halteres()))
ex('rosca_corda', 'biceps', 'antebraco', 42, dict(EM_PE, braco=(180, 150), abre=1, **NEUTRA), dict(braco=(174, 44), pega=(0, 0.5, 1)),
   lambda: monta(polia(1.0, 0.18), corda((0, 0.87, 0.18))))

# ================================================================ TRÍCEPS
CABO_ALTO = dict(EM_PE, quadril=(0, -0.05, 0.92), tronco=10, abre=3)
ex('triceps_corda', 'triceps', '', 118, dict(CABO_ALTO, braco=(182, 58), pega=(0, -0.5, 1), palma=(-1, 0, 0)), dict(braco=(182, 172), abre2=14, pega=(0, 1, 0)),
   lambda: monta(estacao(0.95, 0.5), corda((0, 0.45, 1.97))))
ex('triceps_barra_polia', 'triceps', '', 118, dict(CABO_ALTO, braco=(182, 58), pega=(1, 0, 0), palma=(0, 0.6, -1)), dict(braco=(177, 154), palma=(0, -1, -0.6)),
   lambda: monta(estacao(0.95, 0.5), cabo((0, 0.45, 1.97), meio()), nas_maos(tubo_solto(0.5))))
ex('triceps_frances_halter', 'triceps', '', 152,
   dict(SENTADO, mao=(0.045, -0.24, 1.2), pega=(0, 0, 1), palma=(0, -0.3, 1), cotovelo=(0.45, 0.4, 1), encolher=18),
   dict(mao=(0.045, -0.03, 1.7), palma=(0, 0, 1), pega=(0, 1, 0)), lambda: monta(cadeira(encosto=4, altura=0.42), halter_no_meio()))
ex('triceps_testa', 'triceps', '', 105, dict(DEITADO, braco=(-6, -4), abre=-2, pega=(1, 0, 0), palma=(0, 1, 0)), dict(braco=(-14, -122), palma=(0, 0, 1)),
   lambda: monta(banco_reto(-0.22), nas_maos(barra(0.12, 1.1))), 14)
ex('mergulho_banco', 'triceps', 'peito ombros', 118,
   dict(quadril=(0, 0.12, 0.515), tronco=-6, pe=(0.12, 0.88, 0), pe_ang=-25, pe_calcanhar=True, mao=(0.24, -0.02, 0.448), mao_aberta=True,
        dedos=(0, 1, 0), palma=(0, 0, -1), cotovelo=(0.15, -1, 0)), dict(quadril=(0, 0.16, 0.3), tronco=-4, encolher=8),
   lambda: monta(banco_de_lado(-0.13, 0.44, 0.48, apoia=False)), 12)
ex('paralelas', 'triceps', 'peito ombros', 60,
   dict(quadril=(0, 0, 1.2), tronco=8, perna=(170, 240), ponta=30, mao=(0.29, 0.06, 1.1), cotovelo=(0.3, -1, 0.2), **NEUTRA),
   dict(quadril=(0, -0.05, 0.95), tronco=24, encolher=8),
   lambda: monta(*[tubo((s * 0.29, -0.35, 1.1), (s * 0.29, 0.4, 1.1), 0.02) for s in (-1, 1)],
                 *[tubo((s * 0.29, f, 0), (s * 0.29, f, 1.1), 0.03) for s in (-1, 1) for f in (-0.35, 0.4)],
                 *[tubo((-0.29, f, 0.03), (0.29, f, 0.03), 0.03) for f in (-0.35, 0.4)]), 10)
ex('triceps_cabo_cabeca', 'triceps', '', 62,
   dict(quadril=(0, 0, 0.88), tronco=20, cabeca=-10, pe=(0.13, 0.26, 0), pe_d=(0.13, -0.26, 0), pe_ang_d=22, braco=(48, -62), abre=-4, pega=(1, 0, 0), palma=(0, 0.5, 0.9)),
   dict(braco=(52, 50), palma=(0, 0.6, -0.8)), lambda: monta(polia(-1.1, 1.55, sentido=1), corda((0, -0.97, 1.55))))
ex('triceps_coice_halter', 'triceps', '', 112, dict(CURVADO, tronco=58, braco=(244, 176), abre=17, **NEUTRA), dict(braco=(246, 250)), halteres)
ex('supino_fechado', 'triceps', 'peito ombros', 70,
   dict(DEITADO, mao=(0.17, -0.42, 1.12), palma=(0, 1, 0), cotovelo=(0.45, 1, -0.4), escapula=-6), dict(mao=(0.17, -0.27, 0.72)),
   lambda: monta(banco_reto(-0.22, suporte=-0.68), nas_maos(barra(0.2, 1.45))), 16)
ex('flexao_fechada', 'triceps', 'peito ombros core', 60, dict(FLEXAO, mao=(0.1, 1.22, 0.008), dedos=(-0.35, 1, 0), cotovelo=(0.35, -1, 0.1)),
   dict(quadril=(0, 0.85, 0.24), tronco=83.5), sobe=14)

# ================================================================ QUADRÍCEPS
AGACHA = dict(quadril=(0, -0.01, 0.915), pe=(0.2, 0, 0), abre_pe=18, tronco=4, joelho=(0.35, 1, 0))
ex('agachamento_livre', 'quadriceps', 'gluteos posterior core', 50, dict(AGACHA, **NAS_COSTAS), dict(quadril=(0, -0.25, 0.5), tronco=36, cabeca=-22),
   lambda: monta(nas_maos(barra())))
NO_CARRINHO = dict(quadril=(0, 0, 0.42), tronco=-52, cabeca=12, pe_ang=-133, joelho=(0.25, 0.2, 1), braco=(152, 128), abre=12, **NEUTRA)
ex('leg_press', 'quadriceps', 'gluteos', 62, dict(NO_CARRINHO, pe=(0.15, 0.6, 1.066), pe_calcanhar=True, abre_pe=6), dict(pe=(0.17, 0.33, 0.814)),
   lambda: monta(leg_press()), 14)
ex('agachamento_goblet', 'quadriceps', 'gluteos core', 42,
   dict(AGACHA, mao=(0.04, 0.2, 1.2), pega=(0, 0.2, 1), palma=(-1, 0, 0), cotovelo=(0.6, 0.2, -1)),
   dict(quadril=(0, -0.22, 0.48), tronco=24, cabeca=-14, mao=(0.04, 0.17, 0.82)), lambda: monta(halter_no_meio(em_pe=True)))
ex('agachamento_corporal', 'quadriceps', 'gluteos', 45, dict(AGACHA, braco=(172, 166), abre=5, mao_aberta=True, **NEUTRA),
   dict(quadril=(0, -0.26, 0.5), tronco=34, cabeca=-22, braco=(88, 86), palma=(-1, 0, 0), pega=(0, 0, 1)))
ex('afundo_halter', 'quadriceps', 'gluteos posterior', 62,
   dict(LADO, quadril=(0, 0, 0.84), pe=(0.11, 0.4, 0), pe_d=(0.11, -0.42, 0), pe_ang_d=42, abre_pe=4, abre=15),
   dict(quadril=(0, 0.02, 0.5), pe_ang_d=62), halteres)
ex('cadeira_extensora', 'quadriceps', '', 55, dict(SENTADO, quadril=(0, 0, 0.64), tronco=-10, perna=(88, 186), abducao=5, braco=(172, 168), abre=12, **NEUTRA),
   dict(perna=(86, 94)), lambda: monta(cadeira(0.53, encosto=10), rolo_na_perna(1), pilha(-0.78, altura=1.5), punhos_do_banco()))
ex('hack_maquina', 'quadriceps', 'gluteos', 60,
   dict(quadril=(0, 0, 0.86), tronco=-28, cabeca=8, pe=(0.17, 0.36, 0.1), pe_ang=-14, pe_calcanhar=True, joelho=(0.3, 1, 0), mao=(0.23, 0.11, 1.48),
        mao_no_tronco=True, dica_no_tronco=True, pega=(0, 0.47, 0.88), palma=(-1, 0, 0), cotovelo=(0.7, 0.3, -1)),
   dict(quadril=(0, 0.19, 0.5)), lambda: monta(hack()), 12)
ex('agachamento_smith', 'quadriceps', 'gluteos', 48, dict(AGACHA, pe=(0.18, 0.16, 0), tronco=0, quadril=(0, 0.0, 0.9), **NAS_COSTAS),
   dict(quadril=(0, -0.11, 0.5), tronco=15, cabeca=-8), lambda: monta(smith(-0.11), nas_maos(barra_smith())), 10)
ex('agachamento_bulgaro', 'quadriceps', 'gluteos posterior', 62,
   dict(LADO, quadril=(0, 0.02, 0.84), tronco=6, pe=(0.1, 0.24, 0), pe_d=(0.1, -0.52, 0.47), pe_ang_d=95, abre_pe=4, abre=14, joelho_d=(0.1, 1, -1)),
   dict(quadril=(0, -0.04, 0.52), tronco=14), lambda: monta(banco_de_lado(-0.56), halteres()))
ex('subida_banco', 'quadriceps', 'gluteos', 62,
   dict(LADO, quadril=(0, -0.02, 0.88), tronco=14, pe=(0.1, 0.32, 0.4), pe_d=(0.1, -0.08, 0), pe_ang_d=22, abre=14, abre_pe=4),
   dict(quadril=(0, 0.3, 1.32), tronco=2, pe_d=(0.1, 0.24, 0.4), pe_ang_d=0), lambda: monta(passo(0.4, altura=0.4, tamanho=(0.6, 0.5)), halteres()), 10)
ex('agachamento_frontal', 'quadriceps', 'gluteos core', 50,
   dict(AGACHA, mao=(0.21, 0.125, 1.46), mao_no_tronco=True, cotovelo=(0.3, 1, -0.5), dica_no_tronco=True, dedos=(0, -1, 0), palma=(0, 0, 1)),
   dict(quadril=(0, -0.2, 0.48), tronco=20, cabeca=-14, dedos=(0, -0.94, 0.34)), lambda: monta(nas_maos(barra())))
ex('agachamento_sumo_halter', 'quadriceps', 'gluteos adutores', 22,
   dict(quadril=(0, 0, 0.86), tronco=4, pe=(0.38, 0, 0), abre_pe=38, joelho=(0.8, 1, 0), mao=(0.045, 0.22, 0.75), pega=(0, 1, 0), palma=(-1, 0, 0), cotovelo=(1, -0.4, 0)),
   dict(quadril=(0, -0.12, 0.52), tronco=18, cabeca=-10, mao=(0.045, 0.1, 0.38)), lambda: monta(halter_no_meio(em_pe=True)))
ex('agachamento_parede', 'quadriceps', 'gluteos', 55,
   dict(quadril=(0, 0, 0.52), tronco=0, pe=(0.15, 0.42, 0), braco=(160, 110), abre=4, mao_aberta=True, pega=(1, 0, 0), palma=(0, 0, -1)),
   dict(quadril=(0, 0, 0.515)), lambda: monta(caixa((0, -0.17, 0.95), (1.3, 0.08, 1.9), escuro())), isometrico=True)

# ================================================================ POSTERIOR
ex('levantamento_terra', 'posterior', 'gluteos costas lombar trapezio core', 122,
   dict(quadril=(0, -0.32, 0.55), tronco=54, cabeca=-28, pe=(0.12, 0, 0), mao=(0.25, 0.1, 0.215), palma=(0, -1, 0), cotovelo=(1, -0.6, 0), escapula=6),
   dict(quadril=(0, 0, 0.92), tronco=-2, cabeca=0, mao=(0.25, 0.17, 0.78), escapula=-6), lambda: monta(nas_maos(barra(0.2))))
STIFF = dict(EM_PE, mao=(0.24, 0.165, 0.79), palma=(0, -1, 0), cotovelo=(1, -0.6, 0))
ex('stiff_halter', 'posterior', 'gluteos lombar', 118, dict(STIFF, mao=(0.25, 0.21, 0.8)), dict(quadril=(0, -0.22, 0.88), tronco=72, cabeca=-30, mao=(0.2, 0.2, 0.47)), halteres)
ex('stiff_barra', 'posterior', 'gluteos lombar', 118, STIFF, dict(quadril=(0, -0.22, 0.88), tronco=72, cabeca=-30, mao=(0.24, 0.18, 0.46)),
   lambda: monta(nas_maos(barra(0.2))))
ex('mesa_flexora', 'posterior', '', 112,
   dict(quadril=(0, 0, 0.63), tronco=90, cabeca=-30, perna=(270, 268), ponta=20, abducao=3, mao=(0.24, 0.62, 0.42), cotovelo=(1, 0.4, -0.3), pega=(0, 1, 0), palma=(-1, 0, 0)),
   dict(perna=(270, 372), ponta=0),
   lambda: monta(almofada((0, 0.12, 0.47), (0.38, 1.1, 0.08)), perfil((0, 0.45, 0.04), (0, 0.45, 0.42), 0.06), perfil((0, -0.25, 0.04), (0, -0.25, 0.42), 0.06),
                 perfil((0, -0.55, 0.04), (0, 1.1, 0.04), 0.07), pes(-0.55, 0.3), rolo_na_perna(-1), pilha(1.12, altura=1.4),
                 *[tubo((s * 0.24, 0.53, 0.42), (s * 0.24, 0.72, 0.42), 0.016, anilha_mat()) for s in (-1, 1)],
                 *[tubo((s * 0.24, 0.55, 0.42), (s * 0.1, 0.5, 0.42), 0.014, aco()) for s in (-1, 1)]), 16)
ex('cadeira_flexora', 'posterior', '', 108,
   dict(SENTADO, quadril=(0, 0, 0.64), tronco=-10, perna=(90, 98), abducao=5, braco=(150, 110), abre=18, **NEUTRA), dict(perna=(90, 194)),
   lambda: monta(cadeira(0.53, encosto=10), rolo_na_perna(-1), tubo((-0.2, 0.27, 0.78), (0.2, 0.27, 0.78), 0.05, estofado()),
                 pilha(-0.78, altura=1.5), *[perfil((s * 0.26, 0.27, 0.78), (s * 0.26, 0.1, 0.46), 0.035) for s in (-1, 1)]))
ex('flexora_deslizante', 'posterior', 'gluteos core', 75,
   dict(quadril=(0, 0, 0.21), tronco=-103, cabeca=14, pe=(0.1, 0.86, 0), pe_ang=-40, pe_calcanhar=True, abre_pe=5, **AO_LADO_DO_CORPO),
   dict(quadril=(0, -0.04, 0.32), tronco=-119, pe=(0.1, 0.36, 0), pe_ang=-18, mao=(0.26, 0.0, 0.012)),
   lambda: monta(caixa((0, 0.55, 0.005), (0.5, 0.95, 0.01), escuro(), chanfro=0.004)), 14)
ex('stiff_unilateral_halter', 'posterior', 'gluteos lombar', 112,
   dict(LADO, quadril=(0, 0, 0.91), pe=(0.06, 0, 0), perna_d=(188, 200), braco=(178, 176), abre=13),
   dict(quadril=(0, -0.1, 0.9), tronco=74, cabeca=-25, perna_d=(262, 266), ponta_d=20, braco=(180, 178), abre=6), halteres)
ex('flexora_em_pe', 'posterior', '', 112,
   dict(quadril=(0, 0, 0.92), tronco=14, pe_d=(0.1, 0, 0), perna=(180, 182), mao=(0.2, 0.44, 1.12), cotovelo=(0.8, -1, -0.4), pega=(1, 0, 0), palma=(0, 1, -0.4)),
   dict(perna=(180, 282)), lambda: monta(pilha(0.8, altura=1.6), perfil((-0.2, 0.48, 1.12), (-0.2, 0.8, 1.12), 0.04), perfil((0.2, 0.48, 1.12), (0.2, 0.8, 1.12), 0.04),
                 tubo((-0.3, 0.44, 1.12), (0.3, 0.44, 1.12), 0.018, anilha_mat()), caneleira('l'), cabo((0.1, 0.67, 0.14), ponto('tornozelo_l', (0, 0, 0.04)))))

# ================================================================ GLÚTEOS
PONTE = dict(quadril=(0, -0.21, 0.2), tronco=-46, cabeca=26, pe=(0.16, 0.36, 0), pe_ang=0)


ex('elevacao_pelvica', 'gluteos', 'posterior', 100, dict(PONTE, mao=(0.62, -0.5, 0.46), mao_aberta=True, dedos=(1, 0, 0), pega=(0, 1, 0), palma=(0, 0, -1), cotovelo=(0.4, -1, 0.4)),
   dict(quadril=(0, -0.08, 0.51), tronco=-90, cabeca=30), lambda: monta(banco_de_lado(-0.58, 0.41)), 12)
ex('elevacao_pelvica_barra', 'gluteos', 'posterior', 78,
   dict(PONTE, mao=(0.32, -0.086, 0.372), palma=(0, 0.4, -1), cotovelo=(1, -0.6, 0)), dict(quadril=(0, -0.08, 0.51), tronco=-90, cabeca=30, mao=(0.32, -0.11, 0.72)),
   lambda: monta(banco_de_lado(-0.58, 0.41), barra_no_quadril()), 12)
ex('coice_cabo', 'gluteos', 'posterior', 118,
   dict(quadril=(0, 0, 0.92), tronco=16, pe_d=(0.1, 0, 0), perna=(172, 178), mao=(0.2, 0.44, 1.12), cotovelo=(0.8, -1, -0.4), pega=(1, 0, 0), palma=(0, 1, -0.4)),
   dict(tronco=26, perna=(216, 222), ponta=20),
   lambda: monta(pilha(0.8, altura=1.6), perfil((-0.2, 0.48, 1.12), (-0.2, 0.8, 1.12), 0.04), perfil((0.2, 0.48, 1.12), (0.2, 0.8, 1.12), 0.04),
                 tubo((-0.3, 0.44, 1.12), (0.3, 0.44, 1.12), 0.018, anilha_mat()), caneleira('l'), cabo((0.1, 0.67, 0.14), ponto('tornozelo_l', (0, 0, 0.04)))))
ex('coice_solo', 'gluteos', '', 112, QUATRO, dict(perna=(268, 358), ponta=0, perna_d=(180, 270), ponta_d=70), sobe=16)
ex('ponte_gluteos', 'gluteos', 'posterior', 75, dict(CHAO, cabeca=6, joelho=(0.05, 0.3, 1), pe=(0.14, 0.44, 0), **AO_LADO_DO_CORPO),
   dict(quadril=(0, -0.05, 0.37), tronco=-124, cabeca=30, mao=(0.26, 0.0, 0.012)), sobe=16)
ex('ponte_unilateral', 'gluteos', 'posterior core', 75, dict(CHAO, cabeca=6, joelho=(0.05, 0.3, 1), pe=(0.1, 0.44, 0), perna_d=(60, 62), **AO_LADO_DO_CORPO),
   dict(quadril=(0, -0.05, 0.35), tronco=-122, cabeca=28, mao=(0.26, 0.0, 0.012), perna_d=(58, 60)), sobe=16)
ex('terra_sumo', 'gluteos', 'posterior quadriceps adutores lombar', 25,
   dict(quadril=(0, -0.2, 0.51), tronco=49, cabeca=-22, pe=(0.42, 0, 0), abre_pe=38, joelho=(0.9, 1, 0), mao=(0.17, 0.08, 0.215), palma=(0, -1, 0), cotovelo=(1, -0.6, 0)),
   dict(quadril=(0, 0, 0.85), tronco=-2, cabeca=0, mao=(0.17, 0.175, 0.7)), lambda: monta(nas_maos(barra(0.2, 1.65))))

# ================================================================ PANTURRILHA
NO_DEGRAU = dict(EM_PE, quadril=(0, 0, 0.978), pe=(0.1, 0, 0.09), pe_ang=-22, abre_pe=4)
SOBE_PONTA = dict(quadril=(0, 0.02, 1.09), pe_ang=38)
ex('panturrilha_em_pe', 'panturrilha', '', 128, dict(NO_DEGRAU, braco=(178, 172), abre=8, **NEUTRA), SOBE_PONTA, lambda: monta(passo(0.2, altura=0.1, tamanho=(0.6, 0.22))), 6)
ex('panturrilha_sentado', 'panturrilha', '', 118,
   dict(SENTADO, tronco=6, quadril=(0, 0, 0.58), pe=(0.12, 0.42, 0.09), pe_ang=-16, abre_pe=3, mao=(0.15, 0.36, 0.74), mao_aberta=True, cotovelo=(1, -0.8, 0), pega=(1, 0, 0),
        palma=(0, 0, -1), dedos=(0, 1, 0)),
   dict(pe_ang=32, mao=(0.15, 0.37, 0.82)), lambda: monta(panturrilha_sentada()), 12)
ex('panturrilha_leg_press', 'panturrilha', '', 78, dict(NO_CARRINHO, pe=(0.11, 0.346, 1.108), pe_ang=-151, abre_pe=3), dict(pe=(0.11, 0.415, 1.176), pe_ang=-100),
   lambda: monta(leg_press(ponta=True)), 14)
ex('panturrilha_maquina', 'panturrilha', '', 128, dict(NO_DEGRAU, mao=(0.26, 0.235, 1.5), cotovelo=(0.8, -0.3, -1), pega=(0, 1, 0), palma=(-1, 0, 0)),
   dict(SOBE_PONTA, mao=(0.26, 0.255, 1.59)), lambda: monta(passo(0.2, altura=0.1, tamanho=(0.6, 0.22)), ombreiras()), 6)
ex('panturrilha_unilateral', 'panturrilha', '', 122,
   dict(NO_DEGRAU, perna_d=(168, 232), braco=(178, 172), abre=6, mao_d=(0.36, 0.34, 1.2), pega_d=(0, 0, 1), palma_d=(-1, 0, 0), cotovelo_d=(0.6, -1, -0.6), **NEUTRA),
   dict(SOBE_PONTA, mao_d=(0.36, 0.34, 1.27)),
   lambda: monta(passo(0.2, altura=0.1, tamanho=(0.6, 0.22)), tubo((-0.36, 0.34, 0), (-0.36, 0.34, 1.6), 0.03), na_mao(halter(), 'l')), 6)

# ================================================================ CORE
ex('prancha', 'core', '', 62,
   dict(quadril=(0, 0.83, 0.27), tronco=84, cabeca=-14, pe=(0.09, -0.125, 0), pe_ang=74, abre_pe=0, mao=(0.17, 1.52, 0.045), pega=(0.0, 0, 1), palma=(-1, 0, 0), cotovelo=(0.1, -0.6, -1)),
   dict(quadril=(0, 0.83, 0.275)), sobe=12, isometrico=True)
ex('abdominal_supra', 'core', '', 72,
   dict(CHAO, cabeca=8, joelho=(0.05, 0.2, 1), pe=(0.13, 0.42, 0), mao=(0.13, -0.6, 0.16), mao_aberta=True, pega=(0, 0, 1), palma=(-1, 0, 0), cotovelo=(1, 0, 0.1)),
   dict(curva=44, cabeca=14, mao=(0.13, -0.46, 0.4), cotovelo=(1, 0.4, 0.3)), sobe=16)
ex('elevacao_pernas', 'core', '', 72, dict(CHAO, cabeca=8, perna=(88, 90), abducao=2, ponta=25, **AO_LADO_DO_CORPO), dict(perna=(6, 8)), sobe=14)
ex('abdominal_cabo', 'core', '', 62,
   dict(quadril=(0, -0.05, 0.48), tronco=14, perna=(180, 270), ponta=70, mao=(0.11, 0.27, 1.1), cotovelo=(0.5, 0.6, -1), pega=(0, 0, 1), palma=(-1, 0, 0)),
   dict(quadril=(0, -0.12, 0.47), tronco=34, curva=62, cabeca=10, perna=(190, 270), mao=(0.09, 0.43, 0.56), cotovelo=(0.6, -0.3, -1), pega=(0, 0.6, 1)),
   lambda: monta(estacao(1.15, 0.55), corda((0, 0.6, 1.97))))
ex('prancha_lateral', 'core', 'abdutores', 70,
   dict(quadril=(0, 0, 0.3), tronco=-79, rolagem=90, perna=(103, 103), abducao=0, ponta=5, mao=(0.36, -0.44, 0.045), pega=(0, 0, 1), palma=(0, 1, 0), cotovelo=(-0.3, 0, -1),
        mao_d=(-0.02, -0.02, 0.44), mao_aberta_d=True, pega_d=(1, 0, 0), palma_d=(0, 0, -1), dedos_d=(0, 1, 0), cotovelo_d=(0, 0, 1)),
   dict(quadril=(0, 0, 0.305)), sobe=10, isometrico=True)
ex('dead_bug', 'core', '', 72,
   dict(CHAO, cabeca=6, perna=(2, 92), abducao=3, braco=(0, 0), abre=0, mao_aberta=True, **NEUTRA),
   dict(perna_d=(80, 84), braco=(-78, -80), perna=(2, 92), braco_d=(0, 0)), sobe=16)
ex('elevacao_joelhos_barra', 'core', '', 50, dict(BARRA_FIXA, mao=(0.26, 0.02, 2.12), perna=(178, 182), ponta=25, quadril=(0, 0.0, 1.075)),
   dict(quadril=(0, 0.04, 1.08), tronco=-8, curva=16, perna=(66, 176)), lambda: monta(portico(0.02)), 6)
ex('abdominal_infra', 'core', '', 72, dict(CHAO, cabeca=8, perna=(30, 120), ponta=20, **AO_LADO_DO_CORPO),
   dict(quadril=(0, -0.05, 0.22), tronco=-112, curva=22, cabeca=20, perna=(-28, 66)), sobe=14)
SENTADO_CHAO = dict(quadril=(0, 0, 0.13), tronco=-36, perna=(52, 118), ponta=0, abducao=3)
ex('giro_russo', 'core', '', 35,
   dict(SENTADO_CHAO, torce=-34, mao=(0.0, 0.17, 0.51), mao_d=(0.32, 0.05, 0.51), pega=(0, 0, 1), palma=(-1, 0, 0), cotovelo=(1, -0.6, 0)),
   dict(torce=34, mao=(0.32, 0.05, 0.51), mao_d=(0.0, 0.17, 0.51)), lambda: monta(disco_nas_maos()), 18)
ex('escalador', 'core', 'quadriceps ombros', 68, dict(FLEXAO, mao=(0.22, 1.27, 0.008), quadril=(0, 0.8, 0.44), tronco=74, pe=(0.09, -0.125, 0), pe_d=(0.09, 0.5, 0.04), pe_ang_d=50),
   dict(pe=(0.09, 0.5, 0.04), pe_ang=50, pe_d=(0.09, -0.125, 0), pe_ang_d=72), sobe=12)
ex('pallof', 'core', '', 15,
   dict(EM_PE, quadril=(0, -0.02, 0.88), pe=(0.2, 0, 0), mao=(0.03, 0.2, 1.16), cotovelo=(1, -0.3, -0.6), pega=(0, 0, 1), palma=(-1, 0, 0)), dict(mao=(0.03, 0.53, 1.18)),
   lambda: monta(polia(0.25, 1.17, x=-1.2, ao_lado=True, sentido=1), cabo((-1.07, 0.25, 1.17), meio()), pegadores('l')))
ex('abdominal_maquina', 'core', '', 62,
   dict(SENTADO, tronco=-8, mao=(0.23, 0.24, 1.5), mao_no_tronco=True, dica_no_tronco=True, cotovelo=(0.5, 1, -0.7), pega=(0, 1, 0), palma=(-1, 0, 0)),
   dict(tronco=2, curva=44, cabeca=8, pega=(0, 0.7, -0.7)), lambda: monta(cadeira(encosto=8, altura=0.36), pilha(-0.8, altura=1.6), alavanca_abdominal()), 12)

# ================================================================ COMPLEMENTOS
PUNHO = dict(quadril=(0, 0, 0.56), tronco=34, cabeca=-6, pe=(0.16, 0.42, 0), mao=(0.17, 0.56, 0.66), pega=(1, 0, 0), palma=(0, 0, 1), cotovelo=(0.4, -1, 0), dedos=(0, 1, -0.7))
ex('rosca_punho', 'antebraco', '', 48, PUNHO, dict(mao=(0.17, 0.53, 0.8), palma=(0, -1, 0.2), dedos=(0, 0.35, 1)), lambda: monta(banco_reto(-0.05, comprimento=0.8), nas_maos(barra(0.1, 1.0))))
ex('rosca_punho_halter', 'antebraco', '', 48, dict(PUNHO, mao_d=(0.17, 0.32, 0.655), mao_aberta_d=True, palma_d=(0, 0, -1), dedos_d=(0, 1, 0)),
   dict(mao=(0.17, 0.53, 0.8), palma=(0, -1, 0.2), dedos=(0, 0.35, 1), dedos_d=(0, 1, 0), palma_d=(0, 0, -1)), lambda: monta(banco_reto(-0.05, comprimento=0.8), na_mao(halter(), 'l')))
ex('rosca_inversa', 'antebraco', 'biceps', 42, dict(EM_PE, braco=(173, 150), abre=5, **PRONADA), dict(braco=(174, 48), palma=(0, 1, -0.6)), lambda: monta(nas_maos(barra(0.13, 1.15))))
ex('rosca_punho_inversa', 'antebraco', '', 48, dict(PUNHO, palma=(0, -1, -0.3), dedos=(0, 0.6, -1), mao=(0.17, 0.5, 0.64)),
   dict(mao=(0.17, 0.56, 0.79), palma=(0, 0.6, -1), dedos=(0, 1, 0.6)), lambda: monta(banco_reto(-0.05, comprimento=0.8), nas_maos(barra(0.08, 1.0))))
ex('encolhimento_halter', 'trapezio', '', 150, dict(LADO, abre=12, encolher=-4), dict(encolher=20), halteres)
ex('encolhimento_barra', 'trapezio', '', 150, dict(EM_PE, braco=(162, 162), abre=6, **PRONADA, encolher=-4), dict(encolher=20), lambda: monta(nas_maos(barra())))
ex('extensao_lombar', 'lombar', 'gluteos posterior', 118,
   dict(quadril=(0, 0.02, 0.86), tronco=128, pe=(0.1, -0.68, 0.32), pe_ang=48, abre_pe=0, mao=(0.05, 0.16, 1.28), mao_no_tronco=True, mao_aberta=True, pega=(0, 0, 1), palma=(0, -1, 0), cotovelo=(1, 0.7, -0.6), dica_no_tronco=True),
   dict(tronco=48, cabeca=-6),
   lambda: monta(almofada((0, -0.07, 0.63), (0.4, 0.18, 0.09), -39, (0, -0.62, 0.78)), tubo((0, 0.0, 0.03), (0, -0.05, 0.55), 0.035), tubo((0, -0.8, 0.03), (0, 0.45, 0.03), 0.032), pes(-0.8), pes(0.45),
                 tubo((0, 0.0, 0.5), (0, -0.72, 0.28), 0.028), caixa((0, -0.6, 0.25), (0.42, 0.3, 0.03), escuro(), rot=48), tubo((-0.2, -0.7, 0.49), (0.2, -0.7, 0.49), 0.045, estofado())))
ex('perdigueiro', 'lombar', 'gluteos core', 118, dict(QUATRO, mao_d=(0.2, 0.46, 0.008)), dict(perna=(268, 270), ponta=30, perna_d=(180, 270), ponta_d=70, mao_d=(0.18, 1.0, 0.56), dedos_d=(0, 1, 0), palma_d=(1, 0, -0.4)), sobe=16)
ex('superman', 'lombar', 'gluteos', 112,
   dict(quadril=(0, 0, 0.115), tronco=90, perna=(270, 270), ponta=70, abducao=5, braco=(90, 90), abre=0, abre_z=12, mao_aberta=True, pega=(1, 0, 0), palma=(0, 0, -1)),
   dict(curva=-26, cabeca=-14, perna=(281, 283), braco=(66, 66)), sobe=16)
MAOS_NO_BANCO = dict(mao=(0.34, -0.06, 0.55), pega=(0, 1, 0), palma=(-1, 0, 0), cotovelo=(0.6, -1, 0))


ex('cadeira_adutora', 'adutores', '', 12, dict(SENTADO, pe=(0.52, 0.32, 0.12), abre_pe=35, joelho=(1, 0.3, 0.6), **MAOS_NO_BANCO), dict(pe=(0.13, 0.42, 0.12), abre_pe=6, joelho=(0.1, 1, 0.6)), lambda: monta(adutora(-1)), 18)
ex('cadeira_abdutora', 'abdutores gluteos', '', 35, dict(SENTADO, pe=(0.1, 0.42, 0.12), abre_pe=6, joelho=(0.1, 1, 0.6), **MAOS_NO_BANCO), dict(pe=(0.48, 0.34, 0.12), abre_pe=32, joelho=(1, 0.3, 0.6)), lambda: monta(adutora(1)), 18)
NO_POSTE = dict(quadril=(0, 0, 0.925), tronco=0, mao_d=(0.42, 0.3, 1.18), pega_d=(0, 0, 1), palma_d=(-1, 0, 0), cotovelo_d=(0.6, -1, -0.6), pe_d=(0.1, 0, 0),
                mao=(0.2, 0.06, 0.98), mao_aberta=True, pega=(0, 0.3, 1), palma=(-1, 0, 0), cotovelo=(1, -0.6, 0))
ex('adutor_cabo', 'adutores', '', 10, dict(NO_POSTE, perna=(180, 180), abducao=30), dict(perna=(172, 172), abducao=-11),
   lambda: monta(poste(-0.42, 0.3), polia(0, 0.14, x=1.25, altura=1.7, ao_lado=True), caneleira('l'), cabo((1.12, 0, 0.14), ponto('tornozelo_l', (0, 0, 0.04)))), 10)
ex('abducao_cabo', 'abdutores', 'gluteos', 160, dict(NO_POSTE, perna=(173, 173), abducao=-8), dict(perna=(180, 180), abducao=36),
   lambda: monta(poste(-0.42, 0.3), polia(0, 0.14, x=-1.15, altura=1.7, ao_lado=True, sentido=1), caneleira('l'), cabo((-1.02, 0, 0.14), ponto('tornozelo_l', (0, 0, 0.04)))), 10)
DE_LADO = dict(quadril=(0, 0, 0.19), tronco=-92, rolagem=90, cabeca=0, abducao=0, perna=(94, 94), ponta=15, mao=(0.02, -0.78, 0.1), mao_aberta=True, pega=(1, 0, 0), palma=(0, 0, 1),
               cotovelo=(1, -0.2, 0), mao_d=(-0.3, -0.22, 0.008), mao_aberta_d=True, pega_d=(0, 1, 0), palma_d=(0, 0, -1), dedos_d=(-1, 0, 0), cotovelo_d=(-0.5, -0.4, 1))
ex('abducao_deitado', 'abdutores', 'gluteos', 235, DE_LADO, dict(perna_d=(52, 52), perna=(94, 94)), sobe=22)
ex('adutor_deitado', 'adutores', '', 62, dict(DE_LADO, perna_d=(38, 148), perna=(94, 94)), dict(perna=(72, 72), perna_d=(38, 148)), sobe=20)

# ================================================================ MÁQUINAS
SUP_INC_M = dict(mao=(0.3, 0.02, 1.1), pivo=(-0.5, 1.68), graus=29)
ex('supino_inclinado_maquina', 'peito', 'triceps ombros', 50,
   dict(quadril=(0, 0, 0.6), tronco=-28, pe=(0.18, 0.42, 0), mao=(0.3, 0, 1.1), palma=(0, 1, -0.6), cotovelo=(1, -0.4, -0.8), escapula=-8), dict(escapula=2),
   lambda: monta(cadeira(encosto=28, altura=0.74), maquina(-0.85, **SUP_INC_M)), guia=arco(**SUP_INC_M))
ex('supino_inclinado_smith', 'peito', 'triceps ombros', 52,
   dict(INCLINADO, mao=(0.35, -0.27, 1.32), palma=(0, 1, 0), cotovelo=(1, 0.3, -0.7), escapula=-8), dict(mao=(0.35, -0.27, 0.98)),
   lambda: monta(banco_regulavel(), smith(-0.27, 1.85), nas_maos(barra_smith())), 14)
PUXADA_M = dict(mao=(0.34, 0.1, 1.58), pivo=(0.8, 1.48), graus=38)
ex('puxada_maquina', 'costas', 'biceps', 140, dict(PUXADA, mao=(0.34, 0.1, 1.58), palma=(0, 1, 0), cotovelo=(0.8, 0.1, -1)), dict(tronco=-6, encolher=-6, escapula=-10),
   lambda: monta(cadeira(base_f=(-0.3, 0.2)), apoio_das_coxas(1.1), maquina(1.15, x=0.47, altura=1.75, **PUXADA_M)), guia=arco(**PUXADA_M))
PULLOVER_M = dict(mao=(0.2, 0.13, 1.54), pivo=(-0.03, 1.08), graus=-118)
ex('pullover_maquina', 'costas', 'peito', 62,
   dict(SENTADO, mao=(0.2, 0.13, 1.54), palma=(0, 1, -1), cotovelo=(1, 0.3, 0.3), encolher=6), dict(palma=(0, -1, -1), cotovelo=(1, -0.5, 0.2), encolher=-4),
   lambda: monta(cadeira(encosto=6, altura=0.68), maquina(-0.78, x=0.45, vao=True, **PULLOVER_M)), guia=arco(**PULLOVER_M))
ex('barra_fixa_assistida', 'costas', 'biceps', 140, dict(BARRA_FIXA, perna=(178, 266), ponta=60, abducao=3),
   dict(quadril=(0, -0.08, 1.4), tronco=-6, cabeca=-8, encolher=-6, escapula=-10), lambda: monta(portico(0.02), graviton(-0.05)), 6)
APOIADA_M = dict(mao=(0.22, 0.36, 0.58), pivo=(0.88, 1.08), graus=-32)
ex('remada_cavalinho_apoiada', 'costas', 'biceps ombro_tras', 122,
   dict(quadril=(0, -0.12, 0.84), tronco=48, cabeca=-20, pe=(0.2, -0.3, 0), pe_ang=12, mao=(0.22, 0.36, 0.58), cotovelo=(0.35, -1, 0.5), escapula=10, **NEUTRA), dict(escapula=-12),
   lambda: monta(almofada((0, 0.25, 0.95), (0.27, 0.08, 0.5), 48, (0, -0.669, 0.743)), perfil((0, 0.5, 0.04), (0, 0.33, 0.86), 0.06), perfil((0, -0.35, 0.04), (0, 1.1, 0.04), 0.07),
                 pes(-0.35, 0.12), maquina(1.15, x=0.38, pega='f', altura=1.4, **APOIADA_M)), 14, guia=arco(**APOIADA_M))
ex('elevacao_lateral_maquina', 'ombros', '', 24,
   dict(SENTADO, tronco=0, braco=(180, 94), abre=10, pega=(0, 0, 1), palma=(-1, 0, 0)), dict(abre=80, palma=(0, 0, -1), pega=(-1, 0, 0)),
   lambda: monta(cadeira(encosto=2, altura=0.6), pilha(-0.62, altura=1.5), alavanca_lateral()), 12)
ex('desenvolvimento_smith', 'ombros', 'triceps', 40, dict(SENTADO, mao=(0.33, 0.14, 1.2), palma=(0, 1, 0), cotovelo=(1, 0.3, -1), cabeca=-6), dict(mao=(0.33, 0.14, 1.63), encolher=8),
   lambda: monta(cadeira(encosto=8, altura=0.7), smith(0.14, 1.95), nas_maos(barra_smith())))
ex('triceps_maquina', 'triceps', '', 62,
   dict(quadril=(0, 0, 0.6), tronco=8, pe=(0.18, 0.4, 0), braco=(118, 22), abre=2, pega=(1, 0, 0), palma=(0, 1, 0)), dict(braco=(118, 112), palma=(0, 0, -1)),
   lambda: monta(cadeira(base_f=(-0.3, 0.3)), almofada((0, 0.35, 0.86), (0.52, 0.28, 0.08), 28, (0, 0.469, 0.883), bracos=True), perfil((0, 0.42, 0.05), (0, 0.36, 0.8), 0.06),
                 perfil((0, 0.3, 0.04), (0, 1.0, 0.04), 0.07), pilha(1.0, altura=1.4), alavanca_do_cotovelo()))
MERGULHO_M = dict(mao=(0.29, 0.1, 0.96), pivo=(-0.6, 0.78), graus=-32)
ex('mergulho_maquina', 'triceps', 'peito ombros', 55, dict(SENTADO, mao=(0.29, 0.1, 0.96), cotovelo=(0.4, -1, 0.2), encolher=6, **NEUTRA), dict(encolher=-4),
   lambda: monta(cadeira(encosto=6, altura=0.6), maquina(-0.82, x=0.4, pega='f', altura=1.5, **MERGULHO_M)), guia=arco(**MERGULHO_M))
ex('paralelas_assistida', 'triceps', 'peito ombros', 60,
   dict(quadril=(0, 0, 1.2), tronco=8, perna=(178, 266), ponta=60, abducao=3, mao=(0.29, 0.06, 1.1), cotovelo=(0.3, -1, 0.2), **NEUTRA), dict(quadril=(0, -0.05, 0.96), tronco=22, encolher=8),
   lambda: monta(*[tubo((s * 0.29, -0.3, 1.1), (s * 0.29, 0.78, 1.1), 0.02, anilha_mat()) for s in (-1, 1)],
                 *[perfil((s * 0.29, -0.3, 1.1), (s * 0.29, -0.3, 0), 0.055) for s in (-1, 1)], *[perfil((s * 0.29, -0.3, 0.03), (s * 0.29, 0.8, 0.03), 0.055) for s in (-1, 1)],
                 graviton(-0.04, 1.4, 0.8)), 10)
ex('leg_press_horizontal', 'quadriceps', 'gluteos', 65,
   dict(quadril=(0, 0.2, 0.46), tronco=-28, cabeca=8, pe=(0.15, 0.917, 0.6), pe_ang=-90, pe_calcanhar=True, abre_pe=0, joelho=(0.25, 0.3, 1), braco=(158, 140), abre=10, **NEUTRA),
   dict(quadril=(0, 0.02, 0.46), braco=(158, 140)), lambda: monta(leg_press_horizontal()), 12)
ex('afundo_smith', 'quadriceps', 'gluteos posterior', 55,
   dict(quadril=(0, 0, 0.84), tronco=2, pe=(0.11, 0.38, 0), pe_d=(0.11, -0.42, 0), pe_ang_d=42, abre_pe=4, **NAS_COSTAS), dict(quadril=(0, 0, 0.5), pe_ang_d=62),
   lambda: monta(smith(-0.11), nas_maos(barra_smith())), 10)
ex('flexora_em_pe_maquina', 'posterior', '', 115,
   dict(quadril=(0, 0, 0.92), tronco=16, pe_d=(0.1, 0, 0), perna=(180, 182), mao=(0.2, 0.44, 1.12), cotovelo=(0.8, -1, -0.4), pega=(1, 0, 0), palma=(0, 1, -0.4)), dict(perna=(180, 280)),
   lambda: monta(pilha(0.8, altura=1.6), perfil((-0.2, 0.48, 1.12), (-0.2, 0.8, 1.12), 0.04), perfil((0.2, 0.48, 1.12), (0.2, 0.8, 1.12), 0.04),
                 tubo((-0.3, 0.44, 1.12), (0.3, 0.44, 1.12), 0.018, anilha_mat()), almofada((0, 0.13, 0.64), (0.34, 0.08, 0.2), 0, (0, -1, 0)), perfil((0, 0.18, 0.62), (0, 0.8, 0.55), 0.055),
                 rolo_na_perna(-1, pernas='l'), perfil((0.3, 0.0, 0.03), (0.3, 0.0, 0.5), 0.05), perfil((0.3, 0.0, 0.03), (0.2, 0.8, 0.03), 0.05)), 12)
ex('gluteo_maquina', 'gluteos', 'posterior', 118,
   dict(quadril=(0, 0, 0.92), tronco=14, pe_d=(0.1, 0, 0), perna=(140, 205), mao=(0.2, 0.44, 1.12), cotovelo=(0.8, -1, -0.4), pega=(1, 0, 0), palma=(0, 1, -0.4)),
   dict(tronco=20, perna=(206, 226), ponta=15),
   lambda: monta(pilha(0.8, altura=1.6), perfil((-0.2, 0.48, 1.12), (-0.2, 0.8, 1.12), 0.04), perfil((0.2, 0.48, 1.12), (0.2, 0.8, 1.12), 0.04),
                 tubo((-0.3, 0.44, 1.12), (0.3, 0.44, 1.12), 0.018, anilha_mat()), rolo_na_coxa(), perfil((0.4, 0.02, 0.03), (0.4, 0.02, 0.9), 0.055), perfil((0.4, 0.02, 0.03), (0.2, 0.8, 0.03), 0.05)), 12)
ex('elevacao_pelvica_maquina', 'gluteos', 'posterior', 80,
   dict(PONTE, mao=(0.62, -0.5, 0.46), mao_aberta=True, dedos=(1, 0, 0), pega=(0, 1, 0), palma=(0, 0, -1), cotovelo=(0.4, -1, 0.4)), dict(quadril=(0, -0.08, 0.51), tronco=-90, cabeca=30),
   lambda: monta(banco_de_lado(-0.58, 0.41), prensa_do_quadril()), 12)
ex('panturrilha_smith', 'panturrilha', '', 132, dict(NO_DEGRAU, **NAS_COSTAS), SOBE_PONTA,
   lambda: monta(passo(0.2, altura=0.1, tamanho=(0.6, 0.22)), smith(-0.11, 2.1), nas_maos(barra_smith())), 8)
ex('lombar_maquina', 'lombar', 'gluteos', 112,
   dict(quadril=(0, 0, 0.6), tronco=42, cabeca=-10, pe=(0.16, 0.44, 0.06), mao=(0.05, 0.16, 1.26), mao_no_tronco=True, mao_aberta=True, pega=(0, 0, 1), palma=(0, -1, 0),
        cotovelo=(1, 0.7, -0.6), dica_no_tronco=True), dict(tronco=-20, cabeca=0),
   lambda: monta(cadeira(base_f=(-0.34, 0.3)), pilha(-0.95, altura=1.5), caixa((0, 0.5, 0.03), (0.5, 0.34, 0.05), escuro(), chanfro=0.012), rolo_nas_costas()), 12)
ex('rotacao_tronco_maquina', 'core', '', 30,
   dict(SENTADO, tronco=0, torce=-34, mao=(0.25, 0.27, 1.2), mao_no_tronco=True, dica_no_tronco=True, cotovelo=(1, -0.6, -0.5), pega=(0, 0, 1), palma=(-1, 0, 0)), dict(torce=34),
   lambda: monta(cadeira(), pilha(-0.62, altura=1.72), giro_do_peito()), 16)
ex('elevacao_joelhos_apoio', 'core', '', 48,
   dict(quadril=(0, 0, 0.98), tronco=-2, perna=(178, 182), ponta=25, abducao=3, mao=(0.27, 0.27, 1.19), cotovelo=(0.1, -0.6, -1), pega=(0, 0.2, 1), palma=(-1, 0, 0), encolher=6),
   dict(quadril=(0, 0.02, 0.99), tronco=-10, curva=16, perna=(68, 176)), lambda: monta(cadeira_romana()), 8)


# ================================================================ SEGUNDO LOTE
DECLINADO = dict(DEITADO, quadril=(0, 0, 0.72), tronco=-108, perna=(66, 172), abducao=9)


def banco_declinado():
    almofada((0, -0.27, 0.51), (0.28, 0.85, 0.08), -17, (0, -0.31, 0.95))
    tubo((0, -0.5, 0.03), (0, -0.5, 0.4), 0.03)
    tubo((0, 0.1, 0.03), (0, 0.1, 0.58), 0.03)
    tubo((0, -0.6, 0.03), (0, 0.45, 0.03), 0.03)
    pes(-0.6)
    pes(0.45)
    tubo((0, 0.1, 0.58), (0, 0.295, 0.705), 0.025)
    tubo((-0.24, 0.286, 0.71), (0.24, 0.286, 0.71), 0.05, estofado())


def cabos_cruzados(z):
    """Torres dos dois lados, com cada mão puxando o cabo do lado oposto."""
    r = []
    for l, s in (('l', 1), ('r', -1)):
        r += polia(0, z, x=s * 1.3, ao_lado=True, sentido=-s) + [cabo((s * 1.17, 0, z), ponto('pega_' + ('r' if l == 'l' else 'l')))]
    return r + pegadores()


def apoio_scott():
    cadeira(base_f=(-0.3, 0.3))
    almofada((0, 0.375, 0.8), (0.52, 0.3, 0.08), 38, (0, 0.616, 0.788), bracos=True)
    perfil((0, 0.44, 0.05), (0, 0.38, 0.74), 0.06)
    perfil((0, 0.3, 0.04), (0, 0.6, 0.04), 0.07)


ex('supino_declinado_halter', 'peito', 'triceps ombros', 58,
   dict(DECLINADO, mao=(0.2, -0.4, 1.17), palma=(0, 1, 0.3), cotovelo=(1, 0.5, -0.5), escapula=-8), dict(mao=(0.38, -0.27, 0.85)),
   lambda: monta(banco_declinado(), halteres()), 16)
ex('supino_neutro_halter', 'peito', 'triceps ombros', 58,
   dict(DEITADO, mao=(0.17, -0.41, 1.1), cotovelo=(0.45, 1, -0.4), escapula=-8, **NEUTRA), dict(mao=(0.25, -0.27, 0.77)),
   lambda: monta(banco_reto(-0.22), halteres()), 18)
ex('crossover_medio', 'peito', '', 18,
   dict(EM_PE, quadril=(0, 0.02, 0.9), tronco=4, pe=(0.12, 0.18, 0), pe_d=(0.12, -0.18, 0), pe_ang_d=18, mao=(0.72, 0.12, 1.3),
        cotovelo=(0.6, -1, 0), pega=(0, 0, 1), palma=(-0.4, 1, 0)),
   dict(mao=(0.05, 0.5, 1.26), cotovelo=(1, -0.2, 0), palma=(-1, 0.2, 0), escapula=8), lambda: monta(torres_dos_lados(1.34)), 10)
ex('flexao_aberta', 'peito', 'triceps ombros core', 48, dict(FLEXAO, mao=(0.42, 1.25, 0.008), cotovelo=(1, -0.5, 0.2), quadril=(0, 0.825, 0.385), tronco=73),
   dict(quadril=(0, 0.85, 0.235), tronco=83.5), sobe=14)
ex('flexao_declinada', 'peito', 'triceps ombros core', 60,
   dict(FLEXAO, quadril=(0, 0.83, 0.55), tronco=89, cabeca=-20, pe=(0.1, -0.09, 0.45), pe_ang=80, mao=(0.3, 1.33, 0.008)), dict(quadril=(0, 0.84, 0.38), tronco=102),
   lambda: monta(banco_de_lado(-0.17, 0.44, 0.45, apoia=False)), 12)
ex('paralelas_peito', 'peito', 'triceps ombros', 60,
   dict(quadril=(0, -0.06, 1.2), tronco=20, cabeca=-6, perna=(176, 256), ponta=30, mao=(0.31, 0.06, 1.1), cotovelo=(0.7, -1, 0.2), **NEUTRA),
   dict(quadril=(0, -0.14, 0.97), tronco=38, encolher=8),
   lambda: monta(*[tubo((s * 0.31, -0.35, 1.1), (s * 0.31, 0.4, 1.1), 0.02) for s in (-1, 1)],
                 *[tubo((s * 0.31, f, 0), (s * 0.31, f, 1.1), 0.03) for s in (-1, 1) for f in (-0.35, 0.4)],
                 *[tubo((-0.31, f, 0.03), (0.31, f, 0.03), 0.03) for f in (-0.35, 0.4)]), 10)

ex('remada_curvada_supinada', 'costas', 'biceps posterior lombar', 128,
   dict(CURVADO, mao=(0.22, 0.14, 0.52), palma=(0, 1, 0), cotovelo=(0.25, -1, 0.6)), dict(mao=(0.22, 0.03, 0.825), escapula=-12),
   lambda: monta(nas_maos(barra())))
ex('remada_smith', 'costas', 'biceps posterior lombar', 128,
   dict(CURVADO, mao=(0.27, 0.1, 0.53), palma=(0, -1, 0), cotovelo=(0.6, -1, 0.6)), dict(mao=(0.27, 0.1, 0.86), escapula=-12),
   lambda: monta(smith(0.1, 1.95), nas_maos(barra_smith())))
ex('remada_sentada_aberta', 'costas', 'biceps ombro_tras', 128,
   dict(quadril=(0, 0, 0.42), tronco=12, pe=(0.13, 0.72, 0.2), pe_ang=-52, pe_calcanhar=True, abre_pe=5, mao=(0.32, 0.52, 0.8),
        palma=(0, 0, -1), cotovelo=(1, -0.5, -0.1), escapula=10), dict(tronco=-4, mao=(0.32, 0.17, 0.8), escapula=-12),
   lambda: monta(almofada((0, -0.05, 0.27), (0.34, 0.62, 0.08)), perfil((0, -0.2, 0.04), (0, -0.2, 0.22), 0.06), perfil((0, -0.32, 0.05), (0, 1.25, 0.05), 0.08),
                 pes(-0.32, 0.26), polia(1.3, 0.74, altura=1.6), caixa((0, 0.89, 0.27), (0.46, 0.03, 0.3), escuro(), rot=-25), perfil((0, 0.92, 0.05), (0, 0.92, 0.22), 0.06),
                 cabo((0, 1.17, 0.74), meio()), nas_maos(tubo_solto(0.85))), 14)
ex('puxada_unilateral', 'costas', 'biceps', 145,
   dict(PUXADA, mao=(0.2, 0.12, 1.6), cotovelo=(0.8, 0.4, -1), braco_d=(174, 158), abre_d=24, mao_aberta_d=True, pega_d=(1, 0, 0), palma_d=(0, 0, -1), **NEUTRA),
   dict(tronco=-8, mao=(0.24, 0.1, 1.15), encolher=-6, escapula=-10, encolher_d=0, escapula_d=0),
   lambda: monta(cadeira(base_f=(-0.3, 0.2)), apoio_das_coxas(), estacao(0.95, 0.85), cabo((0, 0.1, 1.97), ponto('pega_l')), pegadores('l')))
ex('pulldown_corda', 'costas', '', 132,
   dict(quadril=(0, -0.12, 0.9), tronco=24, cabeca=-12, pe=(0.14, 0, 0), mao=(0.1, 0.62, 1.42), pega=(0, -0.5, 1), palma=(-1, 0, 0), cotovelo=(1, -0.4, 0.6)),
   dict(tronco=16, mao=(0.24, 0.17, 0.78), pega=(0, 1, 0.4)), lambda: monta(estacao(1.15, 0.45), corda((0, 0.7, 1.97))))

ex('desenvolvimento_halter_em_pe', 'ombros', 'triceps', 32, dict(EM_PE, mao=(0.33, 0.07, 1.5), palma=(0, 1, 0), cotovelo=(1, 0.3, -1)), dict(mao=(0.2, 0.0, 2.02), encolher=8), halteres, 8)
ex('elevacao_lateral_sentado', 'ombros', '', 22, dict(SENTADO, tronco=0, braco=(180, 176), abre=20, **NEUTRA), dict(braco=(176, 168), abre=84, abre2=80, palma=(0, 0, -1)),
   lambda: monta(banco_reto(-0.12, altura=0.49, comprimento=0.7), halteres()))
ex('elevacao_frontal_anilha', 'ombros', '', 52, dict(EM_PE, mao=(0.155, 0.2, 0.82), cotovelo=(1, -0.6, 0), **NEUTRA), dict(mao=(0.155, 0.58, 1.4), pega=(0, 0, 1)), lambda: monta(disco_nas_maos()))
ex('elevacao_frontal_cabo', 'ombros', '', 60,
   dict(EM_PE, braco=(176, 172), abre=8, braco_d=(180, 174), abre_d=8, **PRONADA), dict(braco=(92, 88), palma=(0, 0, -1), braco_d=(180, 174), palma_d=(0, -1, 0), pega_d=(1, 0, 0)),
   lambda: monta(polia(-1.05, 0.2, x=0.27, sentido=1), cabo((0.27, -0.92, 0.2), ponto('pega_l')), pegadores('l')))
ex('crucifixo_inverso_curvado', 'ombro_tras', 'trapezio lombar', 150, dict(CURVADO, tronco=66, cabeca=-20, braco=(180, 172), abre=6, escapula=10, **NEUTRA),
   dict(abre=82, abre2=76, palma=(0, 0, -1), escapula=-14), halteres, 16)
ex('crucifixo_inverso_cabo', 'ombro_tras', 'trapezio', 160,
   dict(EM_PE, mao=(-0.06, 0.52, 1.36), mao_d=(-0.06, 0.52, 1.46), pega=(0, 0, 1), palma=(-1, 0, 0), cotovelo=(1, -0.4, 0), escapula=10),
   dict(mao=(0.72, 0.1, 1.42), mao_d=(0.72, 0.1, 1.42), palma=(0, 1, 0), escapula=-14), lambda: monta(cabos_cruzados(1.6)), 12)

ex('rosca_direta_halter', 'biceps', '', 35, dict(LADO, braco=(178, 168), abre=15, **SUPINADA), dict(braco=(174, 42), palma=(0, -1, 0.4)), halteres)
ex('rosca_martelo_cruzada', 'biceps', 'antebraco', 24, dict(LADO, braco=(180, 164), abre=19, abre2=19), dict(braco=(160, 40), abre=8, abre2=46, pega=(0.3, 0.5, 1), braco_d=(180, 164), abre_d=19, abre2_d=19, pega_d=(0, 1, 0), palma_d=(-1, 0, 0)), halteres)
ex('rosca_unilateral_cabo', 'biceps', '', 42, dict(EM_PE, braco=(182, 160), abre=6, braco_d=(180, 172), abre_d=10, **SUPINADA),
   dict(braco=(174, 42), palma=(0, -1, 0.6), braco_d=(180, 172), palma_d=(0, 1, 0)),
   lambda: monta(polia(1.0, 0.18, x=0.2), cabo((0.2, 0.87, 0.18), ponto('pega_l')), pegadores('l')))
ex('rosca_scott_barra', 'biceps', '', 55,
   dict(quadril=(0, 0, 0.6), tronco=14, pe=(0.18, 0.4, 0), braco=(128, 122), abre=2, pega=(1, 0, 0), palma=(0, 0, 1)), dict(braco=(128, 22), palma=(0, -1, 0.3)),
   lambda: monta(apoio_scott(), nas_maos(barra(0.1, 1.1))))
ex('rosca_scott_halter', 'biceps', '', 50,
   dict(quadril=(0, 0, 0.6), tronco=14, pe=(0.18, 0.4, 0), braco=(128, 122), abre=2, pega=(1, 0, 0), palma=(0, 0, 1), mao_aberta_d=True, pega_d=(1, 0, 0), palma_d=(0, 0, -1), braco_d=(128, 122)),
   dict(braco=(128, 22), palma=(0, -1, 0.3), braco_d=(128, 122), pega_d=(1, 0, 0), palma_d=(0, 0, -1)), lambda: monta(apoio_scott(), na_mao(halter(), 'l')))
ex('rosca_polia_alta', 'biceps', '', 12, dict(EM_PE, mao=(0.7, 0.06, 1.46), cotovelo=(0.3, 0.2, -1), pega=(0, 1, 0), palma=(0, 0, 1)),
   dict(mao=(0.29, 0.09, 1.62), palma=(-1, 0, -0.3)), lambda: monta(torres_dos_lados(1.62)), 8)

ex('triceps_testa_halter', 'triceps', '', 105, dict(DEITADO, braco=(-6, -4), abre=-1, pega=(0, 1, 0), palma=(-1, 0, 0)), dict(braco=(-14, -118), pega=(0, 0, 1)), lambda: monta(banco_reto(-0.22), halteres()), 14)
ex('triceps_frances_barra', 'triceps', '', 145,
   dict(SENTADO, mao=(0.13, -0.24, 1.24), pega=(1, 0, 0), palma=(0, -0.3, 1), cotovelo=(0.45, 0.4, 1), encolher=18), dict(mao=(0.13, -0.02, 1.7), palma=(0, 0.3, 1)),
   lambda: monta(cadeira(encosto=4, altura=0.42), nas_maos(barra(0.09, 1.0))))
ex('triceps_unilateral_cabo', 'triceps', '', 118, dict(CABO_ALTO, braco=(182, 58), abre=6, pega=(1, 0, 0), palma=(0, 0.6, -1), palma_d=(0, -1, 0), braco_d=(180, 160), abre_d=9),
   dict(braco=(177, 160), palma=(0, -1, -0.6), braco_d=(180, 160), palma_d=(0, -1, 0)), lambda: monta(estacao(0.95, 0.5, x=0.2), cabo((0.2, 0.45, 1.97), ponto('pega_l')), pegadores('l')))
ex('triceps_supinado_polia', 'triceps', '', 118, dict(CABO_ALTO, braco=(182, 58), abre=5, pega=(1, 0, 0), palma=(0, -0.6, 1)), dict(braco=(177, 154), palma=(0, 1, 0.6)),
   lambda: monta(estacao(0.95, 0.5), cabo((0, 0.45, 1.97), meio()), nas_maos(tubo_solto(0.5))))
ex('triceps_coice_cabo', 'triceps', '', 112, dict(CURVADO, tronco=58, braco=(244, 170), abre=15, braco_d=(180, 160), abre_d=6, **NEUTRA),
   dict(braco=(246, 246), braco_d=(180, 160), abre_d=6, abre=15), lambda: monta(polia(1.05, 0.7, x=0.3), cabo((0.3, 0.92, 0.7), ponto('pega_l')), pegadores('l')))

ex('afundo_corporal', 'quadriceps', 'gluteos posterior', 62,
   dict(quadril=(0, 0, 0.84), tronco=0, pe=(0.11, 0.4, 0), pe_d=(0.11, -0.42, 0), pe_ang_d=42, abre_pe=4, mao=(0.19, 0.06, 0.98), mao_no_tronco=True, dica_no_tronco=True, mao_aberta=True, pega=(0, 0.3, 1), palma=(-1, 0, 0), cotovelo=(1, -0.6, 0)),
   dict(quadril=(0, 0.02, 0.5), pe_ang_d=62))
ex('afundo_barra', 'quadriceps', 'gluteos posterior', 55,
   dict(quadril=(0, 0, 0.84), tronco=4, pe=(0.11, 0.4, 0), pe_d=(0.11, -0.42, 0), pe_ang_d=42, abre_pe=4, **NAS_COSTAS), dict(quadril=(0, 0.0, 0.5), tronco=8, pe_ang_d=62), lambda: monta(nas_maos(barra())), 10)
ex('agachamento_bulgaro_corporal', 'quadriceps', 'gluteos posterior', 62,
   dict(quadril=(0, 0.02, 0.84), tronco=6, pe=(0.1, 0.24, 0), pe_d=(0.1, -0.52, 0.47), pe_ang_d=95, abre_pe=4, joelho_d=(0.1, 1, -1), mao=(0.04, 0.25, 1.24), mao_no_tronco=True, dica_no_tronco=True,
        pega=(0, 0, 1), palma=(-1, 0, 0), cotovelo=(1, 0, -0.8)), dict(quadril=(0, -0.04, 0.52), tronco=14), lambda: monta(banco_de_lado(-0.56)))
ex('agachamento_halter', 'quadriceps', 'gluteos posterior', 48, dict(AGACHA, pe=(0.15, 0, 0), abre_pe=10, joelho=(0.15, 1, 0), braco=(180, 176), abre=17, **NEUTRA),
   dict(quadril=(0, -0.24, 0.52), tronco=36, cabeca=-22, braco=(180, 176)), halteres)
ex('agachamento_sumo_corporal', 'quadriceps', 'gluteos adutores', 22,
   dict(quadril=(0, 0, 0.86), tronco=2, pe=(0.38, 0, 0), abre_pe=38, joelho=(0.8, 1, 0), mao=(0.04, 0.25, 1.24), mao_no_tronco=True, dica_no_tronco=True, pega=(0, 0, 1), palma=(-1, 0, 0), cotovelo=(1, 0, -0.8)),
   dict(quadril=(0, -0.12, 0.52), tronco=16, cabeca=-10))
ex('extensora_unilateral', 'quadriceps', '', 55,
   dict(SENTADO, quadril=(0, 0, 0.64), tronco=-10, perna=(88, 186), perna_d=(88, 186), abducao=5, braco=(172, 168), abre=12, **NEUTRA), dict(perna=(86, 94), perna_d=(88, 186)),
   lambda: monta(cadeira(0.53, encosto=10), rolo_na_perna(1, pernas='l'), pilha(-0.78, altura=1.5), punhos_do_banco()))
ex('afundo_lateral', 'quadriceps', 'adutores gluteos', 18,
   dict(quadril=(0, 0, 0.8), tronco=6, pe=(0.46, 0, 0), abre_pe=14, joelho=(0.3, 1, 0), mao=(0.04, 0.25, 1.24), mao_no_tronco=True, dica_no_tronco=True, pega=(0, 0, 1), palma=(-1, 0, 0), cotovelo=(1, 0, -0.8)),
   dict(quadril=(0.3, -0.2, 0.55), tronco=30, cabeca=-14), sobe=10)
ex('subida_banco_corporal', 'quadriceps', 'gluteos', 62,
   dict(quadril=(0, -0.02, 0.88), tronco=14, pe=(0.1, 0.32, 0.4), pe_d=(0.1, -0.08, 0), pe_ang_d=22, abre_pe=4, braco=(180, 150), abre=12, mao_aberta=True, **NEUTRA),
   dict(quadril=(0, 0.3, 1.32), tronco=2, pe_d=(0.1, 0.24, 0.4), pe_ang_d=0, braco=(176, 172)), lambda: monta(passo(0.4, altura=0.4, tamanho=(0.6, 0.5))), 10)

ex('bom_dia_barra', 'posterior', 'gluteos lombar', 112, dict(EM_PE, tronco=4, **NAS_COSTAS), dict(quadril=(0, -0.22, 0.88), tronco=70, cabeca=-28), lambda: monta(nas_maos(barra(0.16))))
ex('stiff_smith', 'posterior', 'gluteos lombar', 118, dict(STIFF, quadril=(0, -0.04, 0.925), mao=(0.24, 0.15, 0.805)), dict(quadril=(0, -0.25, 0.88), tronco=72, cabeca=-30, mao=(0.24, 0.15, 0.47)),
   lambda: monta(smith(0.15, 1.95), nas_maos(barra_smith())))
ex('mesa_flexora_unilateral', 'posterior', '', 112,
   dict(quadril=(0, 0, 0.63), tronco=90, cabeca=-30, perna=(270, 268), perna_d=(270, 268), ponta=20, abducao=3, mao=(0.24, 0.62, 0.42), cotovelo=(1, 0.4, -0.3), pega=(0, 1, 0), palma=(-1, 0, 0)),
   dict(perna=(270, 372), ponta=0, perna_d=(270, 268), ponta_d=20),
   lambda: monta(almofada((0, 0.12, 0.47), (0.38, 1.1, 0.08)), perfil((0, 0.45, 0.04), (0, 0.45, 0.42), 0.06), perfil((0, -0.25, 0.04), (0, -0.25, 0.42), 0.06),
                 perfil((0, -0.55, 0.04), (0, 1.1, 0.04), 0.07), pes(-0.55, 0.3), rolo_na_perna(-1, pernas='l'), pilha(1.12, altura=1.4),
                 *[tubo((s * 0.24, 0.53, 0.42), (s * 0.24, 0.72, 0.42), 0.016, anilha_mat()) for s in (-1, 1)],
                 *[tubo((s * 0.24, 0.55, 0.42), (s * 0.1, 0.5, 0.42), 0.014, aco()) for s in (-1, 1)]), 16)

ex('elevacao_pelvica_unilateral', 'gluteos', 'posterior core', 92,
   dict(PONTE, pe=(0.1, 0.36, 0), perna_d=(42, 100), ponta_d=10, mao=(0.62, -0.5, 0.46), mao_aberta=True, dedos=(1, 0, 0), pega=(0, 1, 0), palma=(0, 0, -1), cotovelo=(0.4, -1, 0.4)),
   dict(quadril=(0, -0.08, 0.51), tronco=-90, cabeca=30, perna_d=(14, 92)), lambda: monta(banco_de_lado(-0.58, 0.41)), 12)
ex('abducao_quatro_apoios', 'gluteos', 'abdutores', 150, QUATRO, dict(perna=(184, 270), abducao=62, ponta=40, perna_d=(180, 270), ponta_d=70, abducao_d=3), sobe=18)
ex('coice_solo_estendido', 'gluteos', 'posterior', 112, dict(QUATRO, perna=(245, 250), ponta=30, perna_d=(180, 270), ponta_d=70), dict(perna=(276, 280), ponta=20, perna_d=(180, 270), ponta_d=70), sobe=16)

ex('panturrilha_halter', 'panturrilha', '', 128, dict(NO_DEGRAU, braco=(178, 175), abre=13, **NEUTRA), SOBE_PONTA, lambda: monta(passo(0.2, altura=0.1, tamanho=(0.6, 0.22)), halteres()), 6)

ex('abdominal_bicicleta', 'core', '', 66,
   dict(CHAO, cabeca=14, curva=30, torce=26, perna=(8, 104), perna_d=(66, 72), abducao=2, ponta=20, mao=(0.13, -0.05, 1.63), mao_no_tronco=True, dica_no_tronco=True, mao_aberta=True, pega=(0, 0, 1), palma=(-1, 0, 0), cotovelo=(1, 0.3, 0)),
   dict(torce=-26, perna=(66, 72), perna_d=(8, 104)), sobe=16)
ex('abdominal_canivete', 'core', '', 72, dict(CHAO, cabeca=6, perna=(86, 88), abducao=2, ponta=25, braco=(-80, -82), abre=0, mao_aberta=True, **NEUTRA),
   dict(quadril=(0, 0, 0.13), tronco=-62, curva=34, perna=(32, 34), braco=(66, 66)), sobe=14)
ex('canoinha', 'core', '', 72, dict(CHAO, curva=26, cabeca=10, perna=(78, 80), abducao=2, ponta=25, braco=(-56, -58), abre=0, mao_aberta=True, **NEUTRA), dict(perna=(78, 80.5)), sobe=12, isometrico=True)
ex('prancha_alta', 'core', 'ombros', 60, FLEXAO, dict(quadril=(0, 0.825, 0.412)), sobe=12, isometrico=True)
ex('elevacao_pernas_barra', 'core', '', 58, dict(BARRA_FIXA, mao=(0.26, 0.02, 2.12), perna=(178, 180), ponta=25, quadril=(0, 0.0, 1.075)),
   dict(quadril=(0, -0.1, 1.09), tronco=8, curva=20, perna=(84, 88)), lambda: monta(portico(0.02)), 6)
ex('inclinacao_lateral_halter', 'core', '', 8,
   dict(EM_PE, inclina=12, braco=(180, 178), abre=6, abre_d=16, **NEUTRA),
   dict(inclina=-11, abre=17, abre_d=6), lambda: monta(na_mao(halter(), 'l')), 8)
ex('rotacao_cabo', 'core', '', 20,
   dict(EM_PE, quadril=(0, -0.02, 0.89), pe=(0.22, 0, 0), torce=-34, mao=(-0.24, 0.42, 1.2), mao_d=(0.3, 0.42, 1.2), cotovelo=(1, -0.3, -0.6), pega=(0, 0, 1), palma=(-1, 0, 0)),
   dict(torce=34, mao=(0.3, 0.42, 1.2), mao_d=(-0.24, 0.42, 1.2)),
   lambda: monta(polia(0.36, 1.2, x=-1.35, ao_lado=True, sentido=1), cabo((-1.22, 0.36, 1.2), meio()), pegadores('l')))

ex('sustentacao_halteres', 'antebraco', 'trapezio core', 30, dict(LADO, abre=12), dict(encolher=1), halteres, isometrico=True)
ex('rosca_inversa_cabo', 'antebraco', 'biceps', 42, dict(EM_PE, braco=(173, 148), abre=4, **PRONADA), dict(braco=(174, 48), palma=(0, 1, -0.6)),
   lambda: monta(polia(1.0, 0.18), cabo((0, 0.87, 0.18), meio()), nas_maos(tubo_solto(0.6))))
ex('remada_alta_barra', 'trapezio', 'ombros biceps', 30, dict(EM_PE, mao=(0.2, 0.18, 0.805), palma=(0, -1, 0), cotovelo=(1, -0.2, 0.5)), dict(mao=(0.2, 0.19, 1.22), encolher=10),
   lambda: monta(nas_maos(barra(0.13, 1.15))))
ex('encolhimento_smith', 'trapezio', '', 150, dict(EM_PE, mao=(0.27, 0.17, 0.79), palma=(0, -1, 0), cotovelo=(1, -0.6, 0), encolher=-4), dict(mao=(0.27, 0.17, 0.865), encolher=20),
   lambda: monta(smith(0.17, 1.95), nas_maos(barra_smith())))
ex('abducao_em_pe', 'abdutores', 'gluteos', 160, dict(NO_POSTE, perna=(180, 180), abducao=2), dict(abducao=38), lambda: monta(poste(-0.42, 0.3)), 10)


ARCOS = {
    # Mãos que se movem em arco, com o cotovelo parado: ponto na metade do caminho.
    'arnold_halter': dict(arco_palma=(-1, 0, 0), arco_pega=(0, -1, 0)),
    'crossover': dict(arco_mao=(0.52, 0.45, 1.2)),
    'crossover_baixo': dict(arco_mao=(0.42, 0.42, 1.08)),
    'elevacao_lateral_cabo': dict(arco_mao=(0.5, 0.25, 0.93)),
    'pullover_halter': dict(arco_mao=(0.045, -0.8, 1.02)),
    'pulldown_braco_reto': dict(arco_mao=(0.22, 0.52, 0.98)),
    'triceps_frances_halter': dict(arco_mao=(0.045, -0.27, 1.52)),
    'rosca_concentrada_halter': dict(arco_mao=(0.12, 0.6, 0.6)),
    'abdominal_cabo': dict(arco_mao=(0.12, 0.45, 0.88)),
    'levantamento_terra': dict(arco_mao=(0.25, 0.205, 0.55)),
    'terra_sumo': dict(arco_mao=(0.17, 0.205, 0.5)),
    'stiff_barra': dict(arco_mao=(0.24, 0.2, 0.66)),
    'stiff_halter': dict(arco_mao=(0.23, 0.215, 0.66)),
    'crossover_medio': dict(arco_mao=(0.54, 0.46, 1.28)),
    'crucifixo_inverso_cabo': dict(arco_mao=(0.44, 0.5, 1.4), arco_mao_d=(0.44, 0.5, 1.45)),
    'elevacao_frontal_anilha': dict(arco_mao=(0.155, 0.49, 1.04)),
    'pulldown_corda': dict(arco_mao=(0.17, 0.52, 0.98)),
    'rotacao_cabo': dict(arco_mao=(0.03, 0.55, 1.2), arco_mao_d=(0.03, 0.55, 1.2)),
    'stiff_smith': dict(arco_mao=(0.24, 0.15, 0.665)),
    'rosca_polia_alta': dict(arco_mao=(0.5, 0.1, 1.72)),
    'triceps_frances_barra': dict(arco_mao=(0.13, -0.28, 1.52)),
    'subida_banco_corporal': dict(arco_pe_d=(0.1, -0.06, 0.36)),
    'subida_banco': dict(arco_pe_d=(0.1, -0.06, 0.36)),
    'perdigueiro': dict(arco_mao_d=(0.19, 0.82, 0.16)),
}
for nome, arco in ARCOS.items():
    EX[nome]['inicio'].update(arco)
    EX[nome]['fim'].update(arco)
