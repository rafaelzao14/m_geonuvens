import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CLOUDS } from '@/src/data/clouds';
import { listCloudCatalogEntries } from '@/src/services/cloudCatalogService';
import { CloudCatalogCategory, CloudCatalogEntry } from '@/src/types/cloud';

const CATEGORY_LABELS: Record<CloudCatalogCategory, string> = {
  genero: 'Gêneros principais',
  especie: 'Espécies',
  variedade: 'Variedades',
  'recurso-suplementar': 'Recursos suplementares',
  'nuvem-acessoria': 'Nuvens acessórias',
  'nuvem-especial': 'Nuvens especiais',
};

const CATEGORY_BADGE_LABELS: Record<CloudCatalogCategory, string> = {
  genero: 'Gênero',
  especie: 'Espécie',
  variedade: 'Variedade',
  'recurso-suplementar': 'Recurso suplementar',
  'nuvem-acessoria': 'Nuvem acessória',
  'nuvem-especial': 'Nuvem especial',
};

const CATEGORIES: CloudCatalogCategory[] = [
  'genero',
  'especie',
  'variedade',
  'recurso-suplementar',
  'nuvem-acessoria',
  'nuvem-especial',
];

export default function AtlasScreen() {
  const [entries, setEntries] = useState<CloudCatalogEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      setEntries(listCloudCatalogEntries());
    }, []),
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Link href="/atlas-new" style={styles.addButton}>
        Adicionar entrada ao atlas
      </Link>
      {CATEGORIES.map((category) => {
        const categoryEntries = entries.filter((entry) => entry.category === category);

        return (
          <View key={category} style={styles.group}>
            <Text style={styles.groupTitle}>{CATEGORY_LABELS[category]}</Text>
            {categoryEntries.map((entry) => (
              <CloudCard key={entry.id} entry={entry} />
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}

function CloudCard({ entry }: { entry: CloudCatalogEntry }) {
  const parentNames = (entry.parentCloudTypeIds ?? [])
    .map((cloudTypeId) => CLOUDS.find((cloud) => cloud.id === cloudTypeId)?.name)
    .filter((name) => name !== undefined)
    .join(', ');
  const aliases = entry.aliases?.join(', ');

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.name}>{entry.name}</Text>
        <Text style={styles.level}>{entry.isCustom ? 'Turma' : CATEGORY_BADGE_LABELS[entry.category]}</Text>
      </View>
      {aliases ? <Text style={styles.meta}>Também conhecida como: {aliases}</Text> : null}
      {parentNames ? <Text style={styles.meta}>Associada a: {parentNames}</Text> : null}
      <Text style={styles.description}>{entry.description}</Text>
      <Text style={styles.sectionTitle}>Características visuais</Text>
      {entry.visualCharacteristics.map((item) => (
        <Text key={item} style={styles.bullet}>
          - {item}
        </Text>
      ))}
      {entry.weatherRelation ? (
        <>
          <Text style={styles.sectionTitle}>Relação com o tempo</Text>
          <Text style={styles.description}>{entry.weatherRelation}</Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f7fbff',
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 32,
  },
  addButton: {
    backgroundColor: '#2b78c2',
    borderRadius: 12,
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 18,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 14,
    textAlign: 'center',
  },
  group: {
    marginBottom: 10,
  },
  groupTitle: {
    color: '#17324d',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 12,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#d8e7f3',
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    padding: 16,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  name: {
    color: '#17324d',
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    marginRight: 10,
  },
  level: {
    backgroundColor: '#eaf4fb',
    borderRadius: 999,
    color: '#2b78c2',
    fontSize: 13,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 5,
    textTransform: 'uppercase',
  },
  description: {
    color: '#40576d',
    fontSize: 16,
    lineHeight: 23,
  },
  meta: {
    color: '#5b7187',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#17324d',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 6,
    marginTop: 14,
  },
  bullet: {
    color: '#40576d',
    fontSize: 15,
    lineHeight: 22,
  },
});
