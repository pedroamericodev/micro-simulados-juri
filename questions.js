// Banco de questões: Tribunal do Júri, CPP arts. 406 a 497 (Ciclos 4 e 5).
// Questões inéditas, elaboradas sobre o texto do CPP e as súmulas/precedentes listados em SOURCES.
// flow: lista de passos { q, yes?, no? } terminando em { end }.

window.MODELS = {
  "dificil": {
    "id": "dificil",
    "name": "Difícil",
    "level": 6,
    "perQuestion": 120,
    "focus": "Literalidade do CPP, exceções legais e distratores plausíveis"
  },
  "muito": {
    "id": "muito",
    "name": "Muito difícil",
    "level": 8,
    "perQuestion": 180,
    "focus": "Casos concretos, nulidades e interpretação sistemática (nível delegado/FGV)"
  },
  "extremo": {
    "id": "extremo",
    "name": "Extremo",
    "level": 10,
    "perQuestion": 240,
    "focus": "Integração de institutos, precedentes qualificados e Constituição (nível magistratura/MP)"
  }
};

window.QUESTIONS = {
  "dificil": [
    {
      "topic": "Absolvição sumária (art. 415)",
      "stem": "Encerrada a instrução preliminar do procedimento do júri, sobre a absolvição sumária é correto afirmar que:",
      "options": [
        "contra a decisão que absolve sumariamente o acusado cabe recurso em sentido estrito.",
        "o juiz absolverá sumariamente quando não se convencer da materialidade do fato.",
        "a inimputabilidade do art. 26, caput, do CP só autoriza a absolvição sumária quando for a única tese defensiva.",
        "a demonstração de causa de exclusão da ilicitude não autoriza absolvição sumária, matéria reservada ao Conselho de Sentença.",
        "a absolvição sumária exige, cumulativamente, prova da inexistência do fato e de não ser o acusado seu autor."
      ],
      "correct": 2,
      "explanation": "O art. 415 lista quatro hipóteses autônomas (inexistência do fato; não ser autor ou partícipe; fato atípico; causa de isenção de pena ou de exclusão do crime). O parágrafo único afasta o inciso IV para o inimputável do art. 26, caput, do CP, salvo quando essa for a única tese defensiva, porque a absolvição imprópria impõe medida de segurança e pode ser pior que uma absolvição própria pelos jurados. A alternativa A erra o recurso (art. 416: apelação). A B descreve a impronúncia (art. 414). A D contraria o inciso IV. A E inventa cumulatividade.",
      "law": "CPP, arts. 414, 415 e 416.",
      "juris": null,
      "review": "Hipóteses do art. 415 e o parágrafo único (inimputável).",
      "flow": [
        {
          "q": "Provada a inexistência do fato, que o acusado não é autor/partícipe, ou que o fato não é crime?",
          "yes": "Absolvição sumária (art. 415, I a III)"
        },
        {
          "q": "Há causa de isenção de pena ou exclusão do crime demonstrada?",
          "no": "Segue para pronúncia ou impronúncia"
        },
        {
          "q": "A causa é a inimputabilidade do art. 26, caput?",
          "no": "Absolvição sumária (art. 415, IV)"
        },
        {
          "q": "É a única tese defensiva?",
          "no": "Não absolve sumariamente; o júri aprecia as demais teses"
        },
        {
          "end": "Absolvição sumária imprópria, com medida de segurança. Recurso: apelação (art. 416)"
        }
      ]
    },
    {
      "topic": "Tempo dos debates em plenário (art. 477)",
      "stem": "No plenário do júri, com dois acusados, o tempo dos debates, segundo o CPP, será de:",
      "options": [
        "1h30 para a acusação e 1h30 para a defesa, com réplica e tréplica de 1h, sem alteração pelo número de réus.",
        "2h30 para a acusação e 2h30 para a defesa, com réplica e tréplica de 2h cada.",
        "3h para a acusação e 3h para a defesa, com réplica e tréplica de 2h cada.",
        "2h30 para a acusação e 2h30 para a defesa, com réplica e tréplica de 1h30 cada.",
        "1h30 para cada acusado, somando 3h por parte, com réplica e tréplica de 1h por acusado."
      ],
      "correct": 1,
      "explanation": "O art. 477 dá 1h30 para a acusação e 1h30 para a defesa, e 1h para réplica e outra para tréplica. Havendo mais de um acusado, o § 2º acrescenta 1h ao tempo de cada parte (1h30 + 1h = 2h30) e eleva ao dobro a réplica e a tréplica (2h). O acréscimo é fixo, não multiplica por acusado.",
      "law": "CPP, art. 477, caput e § 2º.",
      "juris": null,
      "review": "Tempos de debates com um e com vários acusados.",
      "flow": [
        {
          "q": "Um acusado: 1h30 acusação, 1h30 defesa, réplica 1h, tréplica 1h."
        },
        {
          "q": "Há mais de um acusado?",
          "no": "Mantém os tempos acima"
        },
        {
          "end": "Acréscimo de 1h para cada parte (2h30) e réplica/tréplica em dobro (2h)"
        }
      ]
    },
    {
      "topic": "Composição do júri e recusas (arts. 447, 463 e 468)",
      "stem": "Sobre a composição do Tribunal do Júri e a formação do Conselho de Sentença:",
      "options": [
        "o júri compõe-se do juiz presidente e de 21 jurados, dos quais 7 formam o Conselho de Sentença.",
        "os trabalhos só podem ser instalados com o comparecimento de todos os 25 jurados sorteados.",
        "comparecendo pelo menos 15 jurados, o juiz declara instalados os trabalhos; cada parte pode recusar imotivadamente até 3 jurados.",
        "cada parte pode recusar imotivadamente até 5 jurados, além das recusas motivadas.",
        "o Conselho de Sentença é formado por 12 jurados, como no modelo anglo-saxão."
      ],
      "correct": 2,
      "explanation": "O júri tem o juiz presidente e 25 jurados sorteados, dos quais 7 formam o Conselho de Sentença (art. 447). Os trabalhos são instalados com pelo menos 15 presentes (art. 463), e cada parte tem até 3 recusas sem motivo (art. 468). Os números 25, 15, 7 e 3 caem juntos para confundir.",
      "law": "CPP, arts. 447, 463 e 468.",
      "juris": null,
      "review": "Números do júri: 25 sorteados, 15 para instalar, 7 no Conselho, 3 recusas.",
      "flow": [
        {
          "q": "25 jurados sorteados para a reunião (arts. 433 e 447)."
        },
        {
          "q": "Compareceram pelo menos 15?",
          "no": "Sorteio de suplentes e nova data (art. 464)"
        },
        {
          "q": "Sorteio dos 7, com até 3 recusas imotivadas por parte (art. 468)."
        },
        {
          "end": "Conselho de Sentença formado por 7 jurados"
        }
      ]
    },
    {
      "topic": "Isenções do serviço do júri (art. 437)",
      "stem": "Está isento do serviço do júri, nos termos do CPP:",
      "options": [
        "o advogado regularmente inscrito na OAB.",
        "o cidadão maior de 60 anos, independentemente de requerimento.",
        "o militar da reserva remunerada.",
        "o servidor público do Poder Executivo estadual.",
        "o cidadão maior de 70 anos que requeira sua dispensa."
      ],
      "correct": 4,
      "explanation": "O art. 437, IX, isenta os maiores de 70 anos que requeiram a dispensa: a isenção depende de pedido. Advogados e servidores do Executivo em geral não constam do rol; o inciso VIII alcança apenas militares em serviço ativo; os servidores isentos são os do Judiciário, MP, Defensoria e da polícia e segurança pública (incisos VI e VII).",
      "law": "CPP, arts. 436 e 437.",
      "juris": null,
      "review": "Rol de isentos do art. 437, com atenção aos que dependem de requerimento.",
      "flow": [
        {
          "q": "É autoridade listada (Presidente, Ministros, Governadores, Secretários, parlamentares, Prefeitos, magistrados, MP, Defensoria)?",
          "yes": "Isento (I a V)"
        },
        {
          "q": "É servidor do Judiciário, MP, Defensoria, polícia/segurança pública, ou militar em serviço ativo?",
          "yes": "Isento (VI a VIII)"
        },
        {
          "q": "Tem mais de 70 anos ou justo impedimento?",
          "no": "Serviço obrigatório (art. 436)"
        },
        {
          "q": "Requereu a dispensa?",
          "no": "Continua obrigado"
        },
        {
          "end": "Isento (IX ou X)"
        }
      ]
    },
    {
      "topic": "Sorteio dos jurados (art. 433)",
      "stem": "Sobre o sorteio dos jurados para a reunião periódica:",
      "options": [
        "serão sorteados 21 jurados, a portas fechadas, presentes o juiz e o MP.",
        "o sorteio será realizado entre o 15º e o 10º dia útil antecedente à instalação da reunião.",
        "a audiência de sorteio será adiada se a defesa, intimada, não comparecer.",
        "o sorteio será realizado entre o 10º e o 5º dia útil antecedente à instalação da reunião.",
        "o jurado não sorteado fica impedido de figurar nas reuniões futuras do mesmo ano."
      ],
      "correct": 1,
      "explanation": "O art. 433 manda sortear 25 jurados, a portas abertas, entre o 15º e o 10º dia útil antes da instalação da reunião (§ 1º). A ausência das partes não adia a audiência (§ 2º), e o jurado não sorteado pode ter o nome incluído de novo em reuniões futuras (§ 3º).",
      "law": "CPP, arts. 432 e 433.",
      "juris": null,
      "review": "Número de jurados sorteados, prazo e publicidade do sorteio.",
      "flow": [
        {
          "q": "Juiz intima MP, OAB e Defensoria para acompanhar (art. 432)."
        },
        {
          "q": "Sorteio de 25 jurados, a portas abertas, entre o 15º e o 10º dia útil antes da reunião."
        },
        {
          "q": "As partes faltaram?",
          "yes": "Sorteio acontece mesmo assim (§ 2º)"
        },
        {
          "end": "Convocação pelo correio ou outro meio hábil (art. 434)"
        }
      ]
    }
  ],
  "muito": [
    {
      "topic": "Desaforamento por excesso de serviço (art. 428)",
      "stem": "A pronúncia de Caio transitou em julgado há sete meses. Nesse período, o julgamento foi adiado duas vezes a pedido da defesa, para diligências, somando dois meses. Caio pede o desaforamento por excesso de serviço. O pedido:",
      "options": [
        "deve ser deferido, porque transcorridos mais de seis meses desde o trânsito em julgado da pronúncia.",
        "deve ser deferido, porque o prazo de seis meses conta da data da pronúncia, e não do seu trânsito em julgado.",
        "não é cabível, porque o tempo de adiamentos e diligências de interesse da defesa não entra na contagem, restando cinco meses.",
        "não é cabível, porque o desaforamento por excesso de serviço só pode ser requerido pelo Ministério Público.",
        "deve ser decidido pelo próprio juiz presidente, que remeterá os autos à comarca mais próxima."
      ],
      "correct": 2,
      "explanation": "O art. 428 admite o desaforamento por excesso de serviço quando o julgamento não puder ocorrer em seis meses do trânsito em julgado da pronúncia, mas o § 1º exclui da contagem adiamentos, diligências e incidentes de interesse da defesa. Sete meses menos dois dá cinco. Quem decide é o Tribunal, ouvidos o juiz e a parte contrária, e o acusado também tem legitimidade.",
      "law": "CPP, arts. 427 e 428, caput e § 1º.",
      "juris": null,
      "review": "Contagem do prazo de seis meses no desaforamento por excesso de serviço.",
      "flow": [
        {
          "q": "Passaram 6 meses do trânsito em julgado da pronúncia?",
          "no": "Incabível"
        },
        {
          "q": "Descontados adiamentos, diligências e incidentes de interesse da defesa, ainda há 6 meses?",
          "no": "Incabível (§ 1º): no caso, 7 − 2 = 5"
        },
        {
          "end": "Tribunal pode desaforar, ouvidos juiz e parte contrária"
        }
      ]
    },
    {
      "topic": "Desaforamento e contraditório (Súmula 712 do STF)",
      "stem": "Diante de forte comoção na cidade, o MP requereu o desaforamento alegando dúvida sobre a imparcialidade do júri. O Tribunal ouviu o juiz presidente e, sem intimar a defesa, deferiu o pedido para comarca vizinha. A decisão é:",
      "options": [
        "válida, porque a oitiva do juiz presidente supre o contraditório.",
        "válida, porque o desaforamento é medida de interesse público, que dispensa a oitiva das partes.",
        "nula, porque o desaforamento só pode ser deslocado para a capital do Estado.",
        "nula, porque é nula a decisão que determina o desaforamento sem audiência da defesa.",
        "anulável, dependendo a nulidade de arguição no plenário do júri na comarca de destino, sob pena de preclusão."
      ],
      "correct": 3,
      "explanation": "A Súmula 712 do STF declara nula a decisão de desaforamento proferida sem audiência da defesa. O desaforamento afasta o julgamento do local do fato, por isso o contraditório é indispensável. Ouvir o juiz presidente é exigência própria do § 3º do art. 427 e não substitui a oitiva da defesa. O destino é outra comarca da mesma região, preferindo as mais próximas.",
      "law": "CPP, art. 427, caput e § 3º.",
      "juris": "STF, Súmula 712.",
      "review": "Requisitos procedimentais do desaforamento.",
      "flow": [
        {
          "q": "Há motivo legal (ordem pública, imparcialidade, segurança do réu ou excesso de serviço)?",
          "no": "Indeferimento"
        },
        {
          "q": "A defesa foi ouvida?",
          "no": "Nulidade (Súmula 712/STF)"
        },
        {
          "q": "O juiz foi ouvido, se não foi ele quem pediu (§ 3º)?",
          "no": "Vício procedimental"
        },
        {
          "end": "Desaforamento para comarca da mesma região, preferindo as mais próximas"
        }
      ]
    },
    {
      "topic": "Referências vedadas nos debates (art. 478)",
      "stem": "Em plenário, o promotor exibe aos jurados a decisão de pronúncia e diz: \"o próprio juiz já reconheceu que há provas contra o réu\". Lembra ainda que o acusado ficou em silêncio no interrogatório. A defesa protesta em ata. Condenado o réu:",
      "options": [
        "não há nulidade, porque a pronúncia integra os autos e pode ser livremente lida em plenário.",
        "não há nulidade, porque a vedação do art. 478 só alcança referências feitas pela defesa.",
        "há nulidade, porque o CPP veda referir-se à pronúncia como argumento de autoridade e ao silêncio do acusado em seu prejuízo.",
        "há nulidade apenas quanto à menção ao silêncio, já que a referência à pronúncia é sempre permitida.",
        "a irregularidade só gera nulidade se os jurados declararem, em quesito próprio, que foram influenciados."
      ],
      "correct": 2,
      "explanation": "O art. 478 proíbe, sob pena de nulidade, que as partes se refiram à pronúncia ou às decisões que julgaram a acusação admissível como argumento de autoridade, e ao silêncio do acusado em seu prejuízo. Usar a pronúncia para dizer que \"o juiz já reconheceu\" é exatamente o argumento de autoridade vedado, e o silêncio é direito constitucional (art. 5º, LXIII). O protesto em ata preserva a matéria.",
      "law": "CPP, art. 478, I e II; CF, art. 5º, LXIII.",
      "juris": null,
      "review": "O que as partes não podem mencionar nos debates.",
      "flow": [
        {
          "q": "A parte citou a pronúncia, decisões que admitiram a acusação ou o uso de algemas?",
          "no": "Verificar o silêncio"
        },
        {
          "q": "Usou como argumento de autoridade, para beneficiar ou prejudicar?",
          "yes": "Nulidade (art. 478, I)"
        },
        {
          "q": "Mencionou o silêncio ou a falta de interrogatório em prejuízo do réu?",
          "yes": "Nulidade (art. 478, II)"
        },
        {
          "end": "Sem vício por esse motivo"
        }
      ]
    },
    {
      "topic": "Quesitação e votação (art. 483)",
      "stem": "Na votação, 4 jurados responderam \"sim\" ao quesito da materialidade e 4 responderam \"sim\" ao da autoria. No quesito seguinte, 4 jurados responderam \"sim\". A defesa sustentou apenas negativa de autoria. É correto afirmar que:",
      "options": [
        "o réu está condenado, porque o quesito genérico só pode ser formulado se houver tese de excludente de ilicitude.",
        "o réu está absolvido, porque o terceiro quesito é \"O jurado absolve o acusado?\", obrigatório mesmo com tese só de negativa de autoria.",
        "a votação é nula, porque o quesito absolutório não poderia ter sido formulado depois do reconhecimento da autoria.",
        "o juiz deve repetir a votação, porque a resposta ao terceiro quesito contradiz a do segundo.",
        "o réu está absolvido, mas o juiz presidente pode desconsiderar o veredicto por ser contrário à prova dos autos."
      ],
      "correct": 1,
      "explanation": "Pelo art. 483, se mais de 3 jurados respondem \"sim\" à materialidade e à autoria, formula-se obrigatoriamente o quesito \"O jurado absolve o acusado?\" (§ 2º), qualquer que seja a tese defensiva. O jurado pode absolver por clemência ou íntima convicção, sem contradição com o reconhecimento da autoria. Com mais de 3 votos \"sim\", o réu está absolvido. O juiz não pode desconsiderar o veredicto; o controle da decisão manifestamente contrária à prova é da apelação (art. 593, III, d).",
      "law": "CPP, arts. 483, caput e §§ 1º e 2º, e 593, III, d.",
      "juris": null,
      "review": "Ordem dos quesitos e o quesito genérico de absolvição.",
      "flow": [
        {
          "q": "Mais de 3 \"sim\" à materialidade?",
          "no": "Absolvição (§ 1º)"
        },
        {
          "q": "Mais de 3 \"sim\" à autoria ou participação?",
          "no": "Absolvição (§ 1º)"
        },
        {
          "q": "\"O jurado absolve o acusado?\": mais de 3 \"sim\"?",
          "yes": "Absolvição"
        },
        {
          "end": "Condenação; segue para diminuição, qualificadoras e aumentos"
        }
      ]
    },
    {
      "topic": "Excesso de linguagem na pronúncia (art. 413, § 1º)",
      "stem": "Na pronúncia, o juiz escreveu que \"não resta qualquer dúvida de que o réu é o autor dos disparos e agiu com frieza incomum\". A defesa recorre. Segundo o CPP e a jurisprudência do STF e do STJ:",
      "options": [
        "não há vício, porque o juiz deve demonstrar convicção plena sobre a autoria para pronunciar.",
        "há excesso de linguagem, e basta desentranhar a decisão e envelopá-la, sem anulá-la.",
        "há excesso de linguagem, que leva à anulação da pronúncia para que outra seja proferida nos limites legais.",
        "há excesso de linguagem, mas o vício é sanado pela proibição de leitura da pronúncia em plenário.",
        "o vício só pode ser alegado após o julgamento em plenário, por apelação."
      ],
      "correct": 2,
      "explanation": "A pronúncia é juízo de admissibilidade: o art. 413, § 1º, limita a fundamentação à indicação da materialidade e dos indícios suficientes. Afirmar certeza da autoria antecipa o mérito e pode influenciar os jurados. A orientação do STF e do STJ é anular a pronúncia para que outra seja proferida; desentranhar e envelopar a peça não basta. O vício se ataca no RESE contra a pronúncia (art. 581, IV).",
      "law": "CPP, arts. 413, § 1º, e 581, IV.",
      "juris": "Orientação reiterada do STF e do STJ: excesso de linguagem leva à anulação da pronúncia, não ao envelopamento.",
      "review": "Limites de fundamentação da pronúncia.",
      "flow": [
        {
          "q": "A pronúncia se limita a materialidade e indícios suficientes?",
          "yes": "Decisão válida"
        },
        {
          "q": "Antecipa juízo de certeza sobre autoria ou mérito: excesso de linguagem."
        },
        {
          "end": "RESE (art. 581, IV) e anulação da pronúncia, para que outra seja proferida"
        }
      ]
    }
  ],
  "extremo": [
    {
      "topic": "Foro por prerrogativa x júri (SV 45)",
      "stem": "Um vereador, cuja prerrogativa de foro perante o Tribunal de Justiça está prevista apenas na Constituição do Estado, comete homicídio doloso. Sobre a competência:",
      "options": [
        "prevalece o foro do Tribunal de Justiça, porque a norma especial afasta a geral.",
        "prevalece a competência do Tribunal do Júri, porque o foro decorre exclusivamente da Constituição estadual.",
        "o vereador será julgado pelo TJ, que formará Conselho de Sentença com desembargadores.",
        "a solução depende da conexão com crime comum, que atrai a competência do TJ.",
        "o vereador será julgado pelo júri apenas se renunciar ao mandato antes da denúncia."
      ],
      "correct": 1,
      "explanation": "A Súmula Vinculante 45 diz que a competência constitucional do júri prevalece sobre o foro por prerrogativa de função estabelecido exclusivamente pela Constituição estadual. O júri está na Constituição Federal (art. 5º, XXXVIII, d), e uma norma estadual não pode afastá-lo. A solução seria outra se o foro estivesse na própria CF, como o do Prefeito (art. 29, X).",
      "law": "CF, arts. 5º, XXXVIII, d, e 29, X.",
      "juris": "STF, Súmula Vinculante 45.",
      "review": "Conflito entre júri e foro por prerrogativa de função.",
      "flow": [
        {
          "q": "O crime é doloso contra a vida?",
          "no": "Regras comuns de competência"
        },
        {
          "q": "O acusado tem foro por prerrogativa?",
          "no": "Tribunal do Júri"
        },
        {
          "q": "O foro está na Constituição Federal?",
          "yes": "Prevalece o foro (ex.: Prefeito no TJ, CF art. 29, X)"
        },
        {
          "end": "Foro só na Constituição estadual: prevalece o júri (SV 45)"
        }
      ]
    },
    {
      "topic": "Legítima defesa da honra (ADPF 779)",
      "stem": "Em feminicídio, a defesa pretende sustentar, na primeira fase e depois em plenário, que o réu agiu para proteger a própria honra diante de suposta traição. À luz da Constituição e do STF:",
      "options": [
        "a tese é admitida em plenário pela plenitude de defesa, mas vedada na primeira fase.",
        "a tese é inconstitucional, e seu uso direto ou indireto por defesa, acusação, autoridade policial ou juízo, em qualquer fase, pode gerar nulidade.",
        "a tese é admitida, mas o juiz deve advertir os jurados de que ela não vincula o Conselho de Sentença.",
        "a tese é vedada apenas à defesa técnica, podendo o próprio acusado invocá-la na autodefesa sem consequência processual.",
        "a absolvição pelo quesito genérico é soberana e não pode ser anulada, ainda que fundada nessa tese."
      ],
      "correct": 1,
      "explanation": "Na ADPF 779 (mérito em 2023), o STF declarou inconstitucional a tese da legítima defesa da honra, por ofensa à dignidade humana, à vida e à igualdade de gênero, e proibiu seu uso, direto ou indireto, pela defesa, pela acusação, pela autoridade policial e pelo juízo, na fase pré-processual, processual e no plenário, sob pena de nulidade. A plenitude de defesa não protege argumento inconstitucional, e a soberania dos veredictos não impede anular julgamento contaminado por ele.",
      "law": "CF, arts. 1º, III, e 5º, caput e XXXVIII.",
      "juris": "STF, ADPF 779.",
      "review": "Limites da plenitude de defesa e da soberania dos veredictos.",
      "flow": [
        {
          "q": "O argumento invoca honra para justificar violência contra a mulher?",
          "no": "Plenitude de defesa normal"
        },
        {
          "q": "Foi usado, direta ou indiretamente, em alguma fase?",
          "no": "Sem vício"
        },
        {
          "end": "Nulidade do ato ou do julgamento (ADPF 779)"
        }
      ]
    },
    {
      "topic": "Inimputabilidade e teses subsidiárias (art. 415, p. ú.)",
      "stem": "Laudo atesta que Névio era, ao tempo do fato, inteiramente incapaz de entender seu caráter ilícito (art. 26, caput, do CP). A defesa sustenta legítima defesa e, subsidiariamente, inimputabilidade. Há prova da materialidade e indícios de autoria, e a legítima defesa não está demonstrada de plano. O juiz deve:",
      "options": [
        "absolver sumariamente com medida de segurança, por ser a solução mais protetiva ao acusado.",
        "absolver sumariamente pela legítima defesa, ainda que não demonstrada, pelo in dubio pro reo.",
        "pronunciar o acusado, porque a inimputabilidade não é a única tese defensiva e a legítima defesa deve ser apreciada pelo júri.",
        "impronunciar o acusado, porque a inimputabilidade afasta os indícios de autoria.",
        "suspender o processo até o restabelecimento da higidez mental, nos termos do incidente de insanidade."
      ],
      "correct": 2,
      "explanation": "O art. 415, parágrafo único, só permite a absolvição imprópria do inimputável quando essa for a única tese defensiva. Se há tese que leve à absolvição própria, sem medida de segurança, o acusado tem direito de levá-la aos jurados. Com materialidade e indícios, a saída é a pronúncia (art. 413). A suspensão do art. 152 trata de doença mental superveniente à infração, não do caso.",
      "law": "CPP, arts. 152, 413 e 415, IV e parágrafo único; CP, art. 26.",
      "juris": null,
      "review": "Absolvição imprópria e direito do acusado ao julgamento das teses próprias.",
      "flow": [
        {
          "q": "A legítima defesa está demonstrada de plano?",
          "yes": "Absolvição sumária própria (art. 415, IV)"
        },
        {
          "q": "A inimputabilidade é a única tese defensiva?",
          "yes": "Absolvição sumária imprópria"
        },
        {
          "q": "Há materialidade e indícios de autoria?",
          "no": "Impronúncia"
        },
        {
          "end": "Pronúncia; o júri aprecia a legítima defesa"
        }
      ]
    },
    {
      "topic": "Execução imediata da condenação do júri (Tema 1068/STF)",
      "stem": "Condenado pelo júri a 9 anos de reclusão por homicídio, o réu, que respondia solto, apela. O juiz presidente determina a prisão para início do cumprimento da pena. Considerando o art. 492 do CPP e a jurisprudência do STF:",
      "options": [
        "a ordem é ilegal, porque o art. 492, I, e, só autoriza a execução imediata para penas iguais ou superiores a 15 anos.",
        "a ordem é ilegal, porque a presunção de inocência impede qualquer execução antes do trânsito em julgado.",
        "a ordem é válida, porque a soberania dos veredictos autoriza a execução imediata da condenação pelo júri, independentemente do total da pena.",
        "a ordem é válida apenas se presentes os requisitos da prisão preventiva.",
        "a ordem é válida apenas depois de confirmada a condenação pelo Tribunal de Justiça."
      ],
      "correct": 2,
      "explanation": "O art. 492, I, e, incluído pela Lei 13.964/2019, previa execução provisória só para penas de 15 anos ou mais. No Tema 1068 da repercussão geral, o STF fixou que a soberania dos veredictos autoriza a execução imediata da condenação imposta pelo júri, independentemente do total da pena. Com isso, o limite de 15 anos deixou de valer e a execução não depende dos requisitos da preventiva.",
      "law": "CPP, art. 492, I, e; CF, art. 5º, XXXVIII, c, e LVII.",
      "juris": "STF, Tema 1068 da repercussão geral (RE 1.235.340).",
      "review": "Execução da pena após condenação no júri.",
      "flow": [
        {
          "q": "Houve condenação pelo Conselho de Sentença?",
          "no": "Sem execução"
        },
        {
          "q": "A pena é de 15 anos ou mais?",
          "yes": "Execução imediata (art. 492, I, e)"
        },
        {
          "end": "Abaixo de 15 anos também: execução imediata (Tema 1068/STF)"
        }
      ]
    },
    {
      "topic": "Standard probatório da pronúncia",
      "stem": "A pronúncia de Sempronio se baseou só em depoimento colhido no inquérito, não repetido em juízo, e em testemunha que, em juízo, disse ter \"ouvido falar\" que ele foi o autor. A decisão invocou o in dubio pro societate. Segundo o CPP e a jurisprudência dos tribunais superiores:",
      "options": [
        "a pronúncia é válida, porque nessa fase vigora o in dubio pro societate e qualquer elemento informativo basta.",
        "a pronúncia é válida, porque o testemunho indireto, colhido em juízo, supre a falta de judicialização do inquérito.",
        "a pronúncia é inválida, porque não pode se fundar exclusivamente em elementos do inquérito nem em testemunho de ouvir dizer, exigindo-se indícios suficientes.",
        "a pronúncia é inválida apenas se o Conselho de Sentença vier a condenar com base nos mesmos elementos.",
        "a questão é de mérito e deve ser reservada aos jurados, por força da soberania dos veredictos."
      ],
      "correct": 2,
      "explanation": "O art. 413 exige indícios suficientes de autoria, e o art. 155 impede decisão fundada exclusivamente em elementos informativos do inquérito. O STJ assentou que a pronúncia não pode se apoiar só nesses elementos nem em testemunho indireto isolado. A Segunda Turma do STF, no ARE 1.067.392 (2019), rejeitou o in dubio pro societate como forma de suprir falta de prova. A primeira fase existe para filtrar acusações sem base mínima.",
      "law": "CPP, arts. 155 e 413.",
      "juris": "STJ (Jurisprudência em Teses): pronúncia não se funda só no inquérito nem em testemunho de ouvir dizer. STF, 2ª Turma, ARE 1.067.392.",
      "review": "Standard probatório da pronúncia e uso do inquérito.",
      "flow": [
        {
          "q": "Há prova da materialidade?",
          "no": "Impronúncia"
        },
        {
          "q": "Os indícios de autoria foram produzidos ou confirmados em juízo?",
          "no": "Não pode pronunciar (art. 155)"
        },
        {
          "q": "São só testemunho de ouvir dizer?",
          "yes": "Insuficiente: impronúncia"
        },
        {
          "end": "Indícios suficientes: pronúncia"
        }
      ]
    }
  ]
};

window.SOURCES = [
  {
    "label": "Código de Processo Penal (Decreto-Lei 3.689/1941), arts. 152, 155, 406 a 497, 581 e 593",
    "url": "https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689.htm"
  },
  {
    "label": "Constituição Federal, arts. 1º, 5º e 29",
    "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm"
  },
  {
    "label": "Código Penal, arts. 26 e 129",
    "url": "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm"
  },
  {
    "label": "STF, Súmula 712 e Súmula Vinculante 45 (pesquisa de súmulas)",
    "url": "https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp"
  },
  {
    "label": "STF, ADPF 779, ARE 1.067.392 e RE 1.235.340 (Tema 1068) (pesquisa de processos)",
    "url": "https://portal.stf.jus.br/"
  },
  {
    "label": "STJ, Jurisprudência em Teses (Tribunal do Júri)",
    "url": "https://scon.stj.jus.br/SCON/jt/"
  },
  {
    "label": "Recorte do conteúdo: Roteiros Ciclos 4 e 5, Processo Penal, Tribunal do Júri (arts. 406 a 497)",
    "url": null
  }
];
