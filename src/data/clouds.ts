import { CloudCatalogEntry, CloudType } from '@/src/types/cloud';

export const CLOUDS: CloudType[] = [
  {
    id: 'cirrus',
    name: 'Cirrus',
    level: 'alta',
    description: 'Nuvens altas, finas, brancas e alongadas, parecidas com fios ou penas.',
    visualCharacteristics: ['Aspecto fibroso', 'Formato de fios ou plumas', 'Cor branca', 'Pouca sombra'],
    weatherRelation: 'Geralmente indicam tempo estável, mas podem anteceder mudanças no tempo.',
  },
  {
    id: 'cirrocumulus',
    name: 'Cirrocumulus',
    level: 'alta',
    description: 'Pequenas nuvens altas agrupadas, formando textura ondulada ou granulada no céu.',
    visualCharacteristics: ['Elementos pequenos', 'Padrão em fileiras', 'Aparência de escamas', 'Sem sombra forte'],
    weatherRelation: 'Podem indicar umidade em altitude e mudança gradual das condições atmosféricas.',
  },
  {
    id: 'cirrostratus',
    name: 'Cirrostratus',
    level: 'alta',
    description: 'Véu fino e esbranquiçado que cobre grande parte do céu e pode formar halo no Sol ou na Lua.',
    visualCharacteristics: ['Camada fina', 'Céu leitoso', 'Pode formar halo', 'Bordas pouco definidas'],
    weatherRelation: 'Frequentemente antecede frentes e pode sinalizar chuva nas próximas horas ou dias.',
  },
  {
    id: 'altocumulus',
    name: 'Altocumulus',
    level: 'media',
    description: 'Nuvens médias em blocos ou rolos, geralmente brancas ou acinzentadas.',
    visualCharacteristics: ['Elementos arredondados', 'Sombras suaves', 'Padrão em grupos', 'Tamanho médio no céu'],
    weatherRelation: 'Podem aparecer antes de instabilidade, especialmente em dias quentes e úmidos.',
  },
  {
    id: 'altostratus',
    name: 'Altostratus',
    level: 'media',
    description: 'Camada média extensa, cinza ou azulada, que deixa o Sol com brilho difuso.',
    visualCharacteristics: ['Camada uniforme', 'Cor cinza-azulada', 'Sol pouco definido', 'Cobre área ampla'],
    weatherRelation: 'Costuma estar associada à aproximação de chuva contínua ou frente atmosférica.',
  },
  {
    id: 'nimbostratus',
    name: 'Nimbostratus',
    level: 'baixa',
    description: 'Camada espessa e escura, associada à chuva persistente e céu fechado.',
    visualCharacteristics: ['Base escura', 'Pouca textura', 'Grande cobertura', 'Aspecto pesado'],
    weatherRelation: 'Relaciona-se à chuva ou neve contínua, geralmente sem trovoadas intensas.',
  },
  {
    id: 'stratocumulus',
    name: 'Stratocumulus',
    level: 'baixa',
    description: 'Nuvens baixas em bancos ou rolos, com partes claras e escuras.',
    visualCharacteristics: ['Blocos grandes', 'Base baixa', 'Áreas de sombra', 'Espaços entre nuvens'],
    weatherRelation: 'Normalmente traz tempo nublado, podendo produzir garoa fraca.',
  },
  {
    id: 'stratus',
    name: 'Stratus',
    level: 'baixa',
    description: 'Camada baixa e uniforme, parecida com neblina elevada.',
    visualCharacteristics: ['Camada lisa', 'Céu acinzentado', 'Pouco contraste', 'Base muito baixa'],
    weatherRelation: 'Pode estar associada à garoa, nevoeiro ou tempo frio e úmido.',
  },
  {
    id: 'cumulus',
    name: 'Cumulus',
    level: 'baixa',
    description: 'Nuvens baixas, brancas, volumosas, com aspecto de algodão e base geralmente plana.',
    visualCharacteristics: ['Contornos bem definidos', 'Topo arredondado', 'Base plana', 'Branco brilhante ao Sol'],
    weatherRelation: 'Frequentemente indicam tempo bom, mas podem crescer e gerar instabilidade.',
  },
  {
    id: 'cumulonimbus',
    name: 'Cumulonimbus',
    level: 'vertical',
    description: 'Nuvens de grande desenvolvimento vertical, densas e associadas a tempestades.',
    visualCharacteristics: ['Formato de torre', 'Topo em bigorna', 'Base escura', 'Grande altura'],
    weatherRelation: 'Associadas a tempestades, raios, chuva intensa, rajadas de vento e granizo.',
  },
];

const SPECIES: CloudCatalogEntry[] = [
  catalog('fibratus', 'Fibratus', 'especie', ['cirrus', 'cirrostratus'], 'Nuvem em filamentos quase retos ou levemente curvos.', ['Fios finos', 'Aspecto fibroso', 'Pouca organização em tufos']),
  catalog('uncinus', 'Uncinus', 'especie', ['cirrus'], 'Cirrus em forma de gancho ou vírgula, com extremidade recurvada.', ['Fios altos', 'Pontas em gancho', 'Aspecto de pluma']),
  catalog('spissatus', 'Spissatus', 'especie', ['cirrus'], 'Cirrus mais espesso, podendo parecer cinzento quando visto contra o Sol.', ['Filamentos densos', 'Partes acinzentadas', 'Textura alta']),
  catalog('castellanus', 'Castellanus', 'especie', ['cirrus', 'cirrocumulus', 'altocumulus', 'stratocumulus'], 'Elementos com pequenas torres ou ameias, indicando instabilidade na camada.', ['Topo em torres', 'Base comum', 'Elementos verticais pequenos']),
  catalog('floccus', 'Floccus', 'especie', ['cirrus', 'cirrocumulus', 'altocumulus'], 'Pequenos tufos com base irregular, muitas vezes com virga abaixo.', ['Tufos isolados', 'Base esfarrapada', 'Aspecto de flocos']),
  catalog('stratiformis', 'Stratiformis', 'especie', ['cirrocumulus', 'altocumulus', 'stratocumulus'], 'Nuvens organizadas em camada ou lençol amplo.', ['Camada extensa', 'Elementos repetidos', 'Cobertura horizontal']),
  catalog('lenticularis', 'Lenticularis', 'especie', ['cirrocumulus', 'altocumulus', 'stratocumulus'], 'Nuvem em lente ou amêndoa, comum perto de relevo e ondas atmosféricas.', ['Formato de lente', 'Bordas suaves', 'Aparência estacionária']),
  catalog('nebulosus', 'Nebulosus', 'especie', ['cirrostratus', 'stratus'], 'Véu ou camada sem detalhes evidentes.', ['Camada uniforme', 'Pouca textura', 'Bordas indefinidas']),
  catalog('fractus', 'Fractus', 'especie', ['stratus', 'cumulus'], 'Fragmentos irregulares e rasgados, geralmente baixos.', ['Pedaços soltos', 'Bordas esfarrapadas', 'Forma mutável']),
  catalog('humilis', 'Humilis', 'especie', ['cumulus'], 'Cumulus de pequeno desenvolvimento vertical, associado a tempo mais estável.', ['Baixa altura', 'Topo arredondado', 'Base plana']),
  catalog('mediocris', 'Mediocris', 'especie', ['cumulus'], 'Cumulus com desenvolvimento vertical moderado.', ['Torres moderadas', 'Contornos definidos', 'Base plana']),
  catalog('congestus', 'Congestus', 'especie', ['cumulus'], 'Cumulus alto e volumoso, etapa de crescimento antes de tempestades.', ['Grande desenvolvimento vertical', 'Topo em couve-flor', 'Base marcada']),
  catalog('calvus', 'Calvus', 'especie', ['cumulonimbus'], 'Cumulonimbus com topo ainda arredondado, sem estrutura fibrosa extensa.', ['Topo inchado', 'Contornos perdendo nitidez', 'Nuvem profunda']),
  catalog('capillatus', 'Capillatus', 'especie', ['cumulonimbus'], 'Cumulonimbus com partes superiores fibrosas ou em bigorna.', ['Topo fibroso', 'Bigorna possível', 'Associado a tempestades']),
  catalog('volutus', 'Volutus', 'especie', ['altocumulus', 'stratocumulus'], 'Nuvem em rolo horizontal, destacada e com aparência de movimento de rotação.', ['Tubo horizontal', 'Rolo baixo ou médio', 'Separada de outras nuvens']),
];

const VARIETIES: CloudCatalogEntry[] = [
  catalog('intortus', 'Intortus', 'variedade', ['cirrus'], 'Filamentos curvados, entrelaçados ou irregularmente torcidos.', ['Fios torcidos', 'Aspecto emaranhado', 'Padrão irregular']),
  catalog('vertebratus', 'Vertebratus', 'variedade', ['cirrus'], 'Elementos dispostos como espinha de peixe ou vértebras.', ['Eixo principal', 'Ramificações laterais', 'Padrão de esqueleto']),
  catalog('undulatus', 'Undulatus', 'variedade', ['cirrocumulus', 'cirrostratus', 'altocumulus', 'altostratus', 'stratocumulus', 'stratus'], 'Nuvens em ondas ou bandas paralelas.', ['Ondulações', 'Bandas repetidas', 'Padrão rítmico']),
  catalog('radiatus', 'Radiatus', 'variedade', ['cirrus', 'altocumulus', 'altostratus', 'stratocumulus', 'cumulus'], 'Bandas que parecem convergir por perspectiva.', ['Linhas paralelas', 'Convergência aparente', 'Faixas no céu']),
  catalog('lacunosus', 'Lacunosus', 'variedade', ['cirrocumulus', 'altocumulus', 'stratocumulus'], 'Camada com buracos arredondados, parecida com rede ou favo.', ['Lacunas claras', 'Padrão de rede', 'Elementos finos']),
  catalog('duplicatus', 'Duplicatus', 'variedade', ['cirrus', 'cirrostratus', 'altocumulus', 'altostratus', 'stratocumulus'], 'Duas ou mais camadas sobrepostas em níveis próximos.', ['Camadas duplicadas', 'Sobreposição', 'Transparência variável']),
  catalog('translucidus', 'Translucidus', 'variedade', ['altocumulus', 'altostratus', 'stratocumulus', 'stratus'], 'Camada suficientemente fina para revelar a posição do Sol ou da Lua.', ['Transparência parcial', 'Sol difuso visível', 'Camada fina']),
  catalog('perlucidus', 'Perlucidus', 'variedade', ['altocumulus', 'stratocumulus'], 'Elementos separados por pequenos espaços que deixam ver o céu.', ['Aberturas entre elementos', 'Céu visível', 'Camada descontínua']),
  catalog('opacus', 'Opacus', 'variedade', ['altocumulus', 'altostratus', 'stratocumulus', 'stratus'], 'Camada suficientemente espessa para ocultar o Sol ou a Lua.', ['Camada opaca', 'Sombra forte', 'Pouca transparência']),
];

const SUPPLEMENTARY_FEATURES: CloudCatalogEntry[] = [
  catalog('incus', 'Incus', 'recurso-suplementar', ['cumulonimbus'], 'Topo em bigorna de cumulonimbus, espalhado horizontalmente em altitude.', ['Formato de bigorna', 'Topo fibroso', 'Extensão horizontal']),
  catalog('mamma', 'Mamma', 'recurso-suplementar', ['cirrus', 'cirrocumulus', 'altocumulus', 'altostratus', 'stratocumulus', 'cumulonimbus'], 'Saliências pendentes na base da nuvem, popularmente chamadas de mammatus.', ['Bolsas arredondadas', 'Base pendente', 'Textura dramática'], ['mammatus']),
  catalog('virga', 'Virga', 'recurso-suplementar', ['cirrocumulus', 'altocumulus', 'altostratus', 'nimbostratus', 'stratocumulus', 'cumulus', 'cumulonimbus'], 'Precipitação que cai da nuvem mas evapora antes de chegar ao solo.', ['Cortinas descendentes', 'Rastros finos', 'Não alcança o solo']),
  catalog('praecipitatio', 'Praecipitatio', 'recurso-suplementar', ['altostratus', 'nimbostratus', 'stratocumulus', 'stratus', 'cumulus', 'cumulonimbus'], 'Precipitação que alcança a superfície.', ['Cortina de chuva', 'Neve ou granizo possível', 'Baixa visibilidade']),
  catalog('arcus', 'Arcus', 'recurso-suplementar', ['cumulus', 'cumulonimbus'], 'Nuvem em arco na dianteira de uma tempestade.', ['Forma de prateleira ou rolo', 'Borda ameaçadora', 'Associada a rajadas']),
  catalog('tuba', 'Tuba', 'recurso-suplementar', ['cumulus', 'cumulonimbus'], 'Coluna ou funil que se projeta da base da nuvem.', ['Formato de funil', 'Rotação possível', 'Pode anteceder tromba ou tornado']),
  catalog('fluctus', 'Fluctus', 'recurso-suplementar', ['cirrus', 'altocumulus', 'stratocumulus', 'stratus', 'cumulus'], 'Ondas em crista semelhantes a ondas quebrando.', ['Cristas enroladas', 'Padrão Kelvin-Helmholtz', 'Curta duração']),
  catalog('asperitas', 'Asperitas', 'recurso-suplementar', ['altocumulus', 'stratocumulus'], 'Base ondulada e turbulenta, com aspecto de mar revolto visto por baixo.', ['Ondas caóticas', 'Base rugosa', 'Contraste dramático']),
  catalog('cavum', 'Cavum', 'recurso-suplementar', ['cirrocumulus', 'altocumulus'], 'Buraco circular ou alongado em camada fina de nuvens.', ['Abertura definida', 'Bordas arredondadas', 'Rastros de gelo possíveis']),
  catalog('murus', 'Murus', 'recurso-suplementar', ['cumulonimbus'], 'Nuvem parede associada a correntes ascendentes de tempestades intensas.', ['Base rebaixada', 'Parede escura', 'Associada a supercélulas']),
  catalog('cauda', 'Cauda', 'recurso-suplementar', ['cumulonimbus'], 'Faixa baixa em forma de cauda ligada a murus ou a uma tempestade.', ['Cauda horizontal', 'Ligação com tempestade', 'Base baixa']),
];

const ACCESSORY_CLOUDS: CloudCatalogEntry[] = [
  catalog('pileus', 'Pileus', 'nuvem-acessoria', ['cumulus', 'cumulonimbus'], 'Pequena nuvem em forma de capuz sobre o topo de uma nuvem convectiva.', ['Capuz liso', 'Acima do topo', 'Curta duração']),
  catalog('velum', 'Velum', 'nuvem-acessoria', ['cumulus', 'cumulonimbus'], 'Véu horizontal atravessado ou envolvido por nuvens convectivas.', ['Véu fino', 'Camada horizontal', 'Associado a crescimento vertical']),
  catalog('pannus', 'Pannus', 'nuvem-acessoria', ['altostratus', 'nimbostratus', 'stratocumulus', 'stratus', 'cumulus', 'cumulonimbus'], 'Fragmentos baixos e irregulares abaixo de outra nuvem.', ['Retalhos baixos', 'Aspecto rasgado', 'Movimento rápido']),
  catalog('flumen', 'Flumen', 'nuvem-acessoria', ['cumulonimbus'], 'Faixa baixa associada ao fluxo de entrada de tempestades intensas.', ['Faixa alongada', 'Ligada a tempestade', 'Base baixa']),
];

const SPECIAL_CLOUDS: CloudCatalogEntry[] = [
  catalog('flammagenitus', 'Flammagenitus', 'nuvem-especial', ['cumulus', 'cumulonimbus'], 'Nuvem formada por calor intenso, como queimadas ou vulcões.', ['Origem em calor intenso', 'Desenvolvimento convectivo', 'Pode conter cinzas ou fumaça']),
  catalog('homogenitus', 'Homogenitus', 'nuvem-especial', ['cirrus', 'cumulus', 'stratus'], 'Nuvem gerada por atividade humana, como trilhas de aeronaves.', ['Origem artificial', 'Trilhas lineares possíveis', 'Pode persistir e se espalhar']),
  catalog('homomutatus', 'Homomutatus', 'nuvem-especial', ['cirrus', 'cirrocumulus', 'cirrostratus'], 'Nuvem que evoluiu de uma nuvem homogenitus persistente.', ['Origem humana anterior', 'Transformação naturalizada', 'Camada ou filamentos']),
  catalog('cataractagenitus', 'Cataractagenitus', 'nuvem-especial', ['stratus'], "Nuvem formada por borrifo e turbulência de grandes quedas d'água.", ['Próxima a cachoeiras', 'Camada baixa', 'Umidade intensa']),
  catalog('silvagenitus', 'Silvagenitus', 'nuvem-especial', ['stratus'], 'Nuvem associada à evapotranspiração de florestas.', ['Sobre áreas florestais', 'Camada baixa', 'Ligada à umidade vegetal']),
];

export const CLOUD_CATALOG: CloudCatalogEntry[] = [
  ...CLOUDS.map((cloud) => ({
    id: cloud.id,
    name: cloud.name,
    category: 'genero' as const,
    parentCloudTypeIds: [cloud.id],
    description: cloud.description,
    visualCharacteristics: cloud.visualCharacteristics,
    weatherRelation: cloud.weatherRelation,
  })),
  ...SPECIES,
  ...VARIETIES,
  ...SUPPLEMENTARY_FEATURES,
  ...ACCESSORY_CLOUDS,
  ...SPECIAL_CLOUDS,
];

function catalog(
  id: string,
  name: string,
  category: CloudCatalogEntry['category'],
  parentCloudTypeIds: CloudCatalogEntry['parentCloudTypeIds'],
  description: string,
  visualCharacteristics: string[],
  aliases?: string[],
): CloudCatalogEntry {
  return {
    id,
    name,
    aliases,
    category,
    parentCloudTypeIds,
    description,
    visualCharacteristics,
  };
}
