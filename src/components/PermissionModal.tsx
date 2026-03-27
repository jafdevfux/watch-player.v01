import React from 'react';
import {Modal, View, Text, TouchableOpacity, StyleSheet} from 'react-native';

interface PermissionModalProps {
  visible: boolean;
  onAllow: () => void;
}

const PermissionModal: React.FC<PermissionModalProps> = ({visible, onAllow}) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Permissão de Localização</Text>
          <Text style={styles.description}>
            Este aplicativo precisa acessar sua localização para funcionar corretamente e exibir conteúdos relevantes.
          </Text>
          <TouchableOpacity style={styles.button} onPress={onAllow}>
            <Text style={styles.buttonText}>Permitir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 30, 0, 0.9)', // Verde escuro com transparência
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#002200', // Verde ainda mais escuro
    padding: 30,
    borderRadius: 20,
    width: '80%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00ff0033',
  },
  title: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  description: {
    color: '#cccccc',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#00cc00',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default PermissionModal;
