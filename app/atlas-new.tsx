import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CLOUDS } from '@/src/data/clouds';
import { saveCustomCloudCatalogEntry } from '@/src/services/cloudCatalogService';
import { CloudCatalogCategory, CloudTypeId } from '@/src/types/cloud';

const CATEGORIES: { id: CloudCatalogCategory; label: string }[] = [
  { id: 'especie', label: 'Espécie' },
  { id: 'variedade', label: 'Variedade' },
  { id: 'recurso-suplementar', label: 'Recurso' },
  { id: 'nuvem-acessoria', label: 'Acessória' },
  { id: 'nuvem-especial', label: 'Especial' },
  { id: 'genero', label: 'Gênero' },
];

export default function NewAtlasEntryScreen() {
  const [name, setName] = useState('');
  const [aliases, setAliases] = useState('');
  const [category, setCategory] = useState<CloudCatalogCategory>('recurso-suplementar');
  const [description, setDescription] = useState('');
  const [visualCharacteristics, setVisualCharacteristics] = useState('');
  const [weatherRelation, setWeatherRelation] = useState('');
  const [parentCloudTypeIds, setParentCloudTypeIds] = useState<CloudTypeId[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const characteristicList = useMemo(
    () => splitLines(visualCharacteristics),
    [visualCharacteristics],
  );

  function toggleCloudType(cloudTypeId: CloudTypeId) {
    if (isSaving) {
      return;
    }

    setParentCloudTypeIds((currentIds) => {
      if (currentIds.includes(cloudTypeId)) {
        return currentIds.filter((id) => id !== cloudTypeId);
      }

      return [...currentIds, cloudTypeId];
    });
  }

  function saveEntry() {
    if (isSaving) {
      return;
    }

    if (!name.trim() || !description.trim() || characteristicList.length === 0) {
      Alert.alert('Campos incompletos', 'Preencha nome, descrição e pelo menos uma característica visual.');
      return;
    }

    try {
      setIsSaving(true);
      saveCustomCloudCatalogEntry({
        name,
        aliases: aliases.split(',').map((alias) => alias.trim()).filter(Boolean),
        category,
        parentCloudTypeIds,
        description,
        visualCharacteristics: characteristicList,
        weatherRelation,
      });

      router.replace('/atlas');
    } catch {
      Alert.alert('Não foi possível salvar', 'Tente novamente ou verifique o armazenamento local.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={96}
      style={styles.container}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.label}>Nome</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Mamma / Mammatus" style={styles.input} />

        <Text style={styles.label}>Aliases</Text>
        <TextInput value={aliases} onChangeText={setAliases} placeholder="mammatus, bolsas de nuvem" style={styles.input} />

        <Text style={styles.label}>Categoria</Text>
        <View style={styles.options}>
          {CATEGORIES.map((item) => (
            <Pressable
              key={item.id}
              style={[styles.option, category === item.id && styles.optionSelected]}
              onPress={() => setCategory(item.id)}
              disabled={isSaving}
            >
              <Text style={[styles.optionText, category === item.id && styles.optionTextSelected]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Associada a quais gêneros?</Text>
        <View style={styles.options}>
          {CLOUDS.map((cloud) => {
            const isSelected = parentCloudTypeIds.includes(cloud.id);

            return (
              <Pressable
                key={cloud.id}
                style={[styles.option, isSelected && styles.optionSelected]}
                onPress={() => toggleCloudType(cloud.id)}
                disabled={isSaving}
              >
                <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{cloud.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="O que os alunos observaram?"
          multiline
          style={[styles.input, styles.textArea]}
        />

        <Text style={styles.label}>Características visuais</Text>
        <TextInput
          value={visualCharacteristics}
          onChangeText={setVisualCharacteristics}
          placeholder={'Uma por linha\nBolsas arredondadas\nBase pendente'}
          multiline
          style={[styles.input, styles.textArea]}
        />

        <Text style={styles.label}>Relação com o tempo</Text>
        <TextInput
          value={weatherRelation}
          onChangeText={setWeatherRelation}
          placeholder="Opcional"
          multiline
          style={[styles.input, styles.textArea]}
        />

        <Pressable
          style={[styles.primaryButton, isSaving && styles.disabledButton]}
          onPress={saveEntry}
          disabled={isSaving}
        >
          {isSaving ? <ActivityIndicator color="#ffffff" /> : null}
          <Text style={styles.primaryButtonText}>
            {isSaving ? 'Salvando...' : 'Salvar no atlas'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f7fbff',
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 160,
  },
  label: {
    color: '#17324d',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#ffffff',
    borderColor: '#c5d9eb',
    borderRadius: 10,
    borderWidth: 1,
    color: '#17324d',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  textArea: {
    minHeight: 92,
    textAlignVertical: 'top',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    backgroundColor: '#e6f0f8',
    borderColor: '#c5d9eb',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  optionSelected: {
    backgroundColor: '#2b78c2',
    borderColor: '#2b78c2',
  },
  optionText: {
    color: '#17324d',
    fontSize: 13,
    fontWeight: '800',
  },
  optionTextSelected: {
    color: '#ffffff',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#2b78c2',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 22,
    paddingVertical: 15,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.58,
  },
});
