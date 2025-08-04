import DocumentPicker from 'react-native-document-picker';

export const pickDocument = async (types = [DocumentPicker.types.allFiles]) => {
  try {
    const result = await DocumentPicker.pickSingle({
      type: types,
      copyTo: 'documentDirectory',
    });
    
    return result;
  } catch (error) {
    if (DocumentPicker.isCancel(error)) {
      throw new Error('User cancelled document picker');
    } else {
      throw error;
    }
  }
};

export const pickMultipleDocuments = async (types = [DocumentPicker.types.allFiles]) => {
  try {
    const results = await DocumentPicker.pick({
      type: types,
      allowMultiSelection: true,
      copyTo: 'documentDirectory',
    });
    
    return results;
  } catch (error) {
    if (DocumentPicker.isCancel(error)) {
      throw new Error('User cancelled document picker');
    } else {
      throw error;
    }
  }
};

export const pickPDF = () => pickDocument([DocumentPicker.types.pdf]);
export const pickImages = () => pickDocument([DocumentPicker.types.images]);
export const pickDocuments = () => pickDocument([
  DocumentPicker.types.pdf,
  DocumentPicker.types.doc,
  DocumentPicker.types.docx,
  DocumentPicker.types.xls,
  DocumentPicker.types.xlsx,
]);
