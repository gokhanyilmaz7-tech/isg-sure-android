import React, { useState, useRef } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  ScrollView, ImageBackground, Image, SafeAreaView, Linking,
  KeyboardAvoidingView, Platform, Alert, LayoutAnimation, UIManager
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { calculateISG } from './utils/isgCalculator';

// Asset Imports
import bgImg from './assets/bg.png';
import clockImg from './assets/clock.png';
import isgExpertImg from './assets/isg_expert.png';
import isgDoctorImg from './assets/isg_doctor.png';
import isgNurseImg from './assets/isg_nurse.png';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function App() {
  const [tehlikeSinifi, setTehlikeSinifi] = useState('az');
  const [calisanSayisi, setCalisanSayisi] = useState('');
  const [sonuclar, setSonuclar] = useState(null);
  const [scale, setScale] = useState(1);
  const viewShotRef = useRef();

  const handleHesapla = () => {
    // Check if input is empty, and format the alert message if so. (Not adding alert right now, just computing)
    const snc = calculateISG(tehlikeSinifi, calisanSayisi);
    
    // Smooth transition effect for the results appearing and resizing
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    setSonuclar(snc);
    setScale(1); // Reset scale on new calculation
  };

  const handleShare = async () => {
    try {
      const uri = await viewShotRef.current.capture();
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Hata', 'Paylaşım bu cihazda desteklenmiyor.');
        return;
      }
      await Sharing.shareAsync(uri, {
        dialogTitle: 'İSG Süre Hesaplamasını Paylaş',
      });
    } catch (error) {
      console.error("Paylaşım hatası:", error);
      Alert.alert('Hata', 'Görüntü oluşturulurken bir hata oluştu.');
    }
  };

  const formatDakika = (dakikaToplami) => {
    if (dakikaToplami === 0) return '0 dk';
    const saat = Math.floor(dakikaToplami / 60);
    const dk = dakikaToplami % 60;
    if (saat > 0) return `${saat} saat ${dk} dk`;
    return `${dk} dk`;
  };

  return (
    <ImageBackground source={bgImg} style={styles.background} blurRadius={Platform.OS === 'ios' ? 10 : 3}>
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
          <ScrollView 
            contentContainerStyle={styles.scrollContainer} 
            showsVerticalScrollIndicator={false}
            overScrollMode="never"
            decelerationRate="normal"
            scrollEventThrottle={16}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Image source={clockImg} style={styles.headerIcon} />
              </View>
              <Text style={styles.title}>İSG Süre Hesaplayıcı</Text>
            </View>

            {/* Input Form Card */}
            <View style={styles.card}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tehlike Sınıfı</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={tehlikeSinifi}
                    onValueChange={(itemValue) => setTehlikeSinifi(itemValue)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Az Tehlikeli" value="az" />
                    <Picker.Item label="Tehlikeli" value="tehlikeli" />
                    <Picker.Item label="Çok Tehlikeli" value="cok" />
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Çalışan Sayısı</Text>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  placeholder="Örn: 150"
                  value={calisanSayisi}
                  onChangeText={setCalisanSayisi}
                  placeholderTextColor="#888"
                />
              </View>

              <TouchableOpacity style={styles.mainButton} onPress={handleHesapla}>
                <Text style={styles.mainButtonText}>HESAPLA</Text>
              </TouchableOpacity>
            </View>

            {/* Action Bar (Scale & Share) */}
            {sonuclar && (
              <View style={styles.actionBar}>
                <View style={styles.scaleControls}>
                  <Text style={styles.actionLabel}>Ölçek:</Text>
                  <TouchableOpacity onPress={() => setScale(s => Math.max(0.5, s - 0.1))} style={styles.scaleBtn}>
                    <Text style={styles.scaleBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.scaleText}>%{Math.round(scale * 100)}</Text>
                  <TouchableOpacity onPress={() => setScale(s => Math.min(1.5, s + 0.1))} style={styles.scaleBtn}>
                    <Text style={styles.scaleBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
                  <Text style={styles.shareBtnText}>📤 Paylaş</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Results Grid */}
            {sonuclar && (
              <ViewShot ref={viewShotRef} options={{ format: 'jpg', quality: 0.9 }}>
                <View style={[styles.resultsContainer, { transform: [{ scale: scale }] }]}>
                  {/* İGU Card */}
                <View style={[styles.resultCard, { borderTopColor: '#0f9d58' }]}>
                  <View style={styles.resultHeader}>
                    <View style={[styles.resultIconWrapper, { borderColor: '#e6f4ea' }]}>
                      <Image source={isgExpertImg} style={styles.avatarImg} />
                    </View>
                    <Text style={styles.resultTitle}>İş Güvenliği Uzmanı</Text>
                  </View>
                  <View style={styles.resultData}>
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Tam Gün (Aylık):</Text>
                      {sonuclar.igu.tamGunSayisi > 0 ? (
                        <Text style={[styles.dataValueFull, { color: '#0f9d58' }]}>{sonuclar.igu.tamGunSayisi} Kişi</Text>
                      ) : (
                        <Text style={styles.dataValueEmpty}>Gerekli Değil</Text>
                      )}
                    </View>
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Kısmi Süreli:</Text>
                      {sonuclar.igu.kismiSureliDakika > 0 ? (
                        <View style={styles.dataValueColumn}>
                          <Text style={[styles.dataValueFull, { color: '#0f9d58' }]}>1 Kişi</Text>
                          <Text style={[styles.dataValuePartTime, { color: '#0f9d58' }]}>
                            {formatDakika(sonuclar.igu.kismiSureliDakika)}
                          </Text>
                          <Text style={[styles.dataValueMins, { color: '#0f9d58' }]}>
                            ({sonuclar.igu.kismiSureliDakika} dk)
                          </Text>
                        </View>
                      ) : (
                        <Text style={styles.dataValueEmpty}>Gerekli Değil</Text>
                      )}
                    </View>
                  </View>
                </View>

                {/* İH Card */}
                <View style={[styles.resultCard, { borderTopColor: '#db4437' }]}>
                  <View style={styles.resultHeader}>
                    <View style={[styles.resultIconWrapper, { borderColor: '#fce8e6' }]}>
                      <Image source={isgDoctorImg} style={styles.avatarImg} />
                    </View>
                    <Text style={styles.resultTitle}>İşyeri Hekimi</Text>
                  </View>
                  <View style={styles.resultData}>
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Tam Gün (Aylık):</Text>
                      {sonuclar.ih.tamGunSayisi > 0 ? (
                        <Text style={[styles.dataValueFull, { color: '#db4437' }]}>{sonuclar.ih.tamGunSayisi} Kişi</Text>
                      ) : (
                        <Text style={styles.dataValueEmpty}>Gerekli Değil</Text>
                      )}
                    </View>
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Kısmi Süreli:</Text>
                      {sonuclar.ih.kismiSureliDakika > 0 ? (
                        <View style={styles.dataValueColumn}>
                          <Text style={[styles.dataValueFull, { color: '#db4437' }]}>1 Kişi</Text>
                          <Text style={[styles.dataValuePartTime, { color: '#db4437' }]}>
                            {formatDakika(sonuclar.ih.kismiSureliDakika)}
                          </Text>
                          <Text style={[styles.dataValueMins, { color: '#db4437' }]}>
                            ({sonuclar.ih.kismiSureliDakika} dk)
                          </Text>
                        </View>
                      ) : (
                        <Text style={styles.dataValueEmpty}>Gerekli Değil</Text>
                      )}
                    </View>
                  </View>
                </View>

                {/* DSP Card */}
                <View style={[styles.resultCard, { borderTopColor: '#f4b400' }]}>
                  <View style={styles.resultHeader}>
                    <View style={[styles.resultIconWrapper, { borderColor: '#fef7e0' }]}>
                      <Image source={isgNurseImg} style={styles.avatarImg} />
                    </View>
                    <Text style={styles.resultTitle}>Diğer Sağlık Personeli</Text>
                  </View>
                  <View style={styles.resultData}>
                    {sonuclar.dsp.mesaj ? (
                      <Text style={styles.dspMessage}>{sonuclar.dsp.mesaj}</Text>
                    ) : (
                      <View style={styles.dataRow}>
                        <Text style={styles.dataLabel}>Kısmi Süreli:</Text>
                        {sonuclar.dsp.dakika > 0 ? (
                          <View style={styles.dataValueColumn}>
                            <Text style={[styles.dataValueFull, { color: '#d49b00' }]}>1 Kişi</Text>
                            <Text style={[styles.dataValuePartTime, { color: '#d49b00' }]}>
                              {formatDakika(sonuclar.dsp.dakika)}
                            </Text>
                            <Text style={[styles.dataValueMins, { color: '#d49b00' }]}>
                              ({sonuclar.dsp.dakika} dk)
                            </Text>
                          </View>
                        ) : (
                          <Text style={styles.dataValueEmpty}>Gerekli Değil</Text>
                        )}
                      </View>
                    )}
                  </View>
                </View>
                </View>
              </ViewShot>
            )}
            {/* Added Bottom padding for floating links */}
            <View style={{height: 80}} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Floating Link Buttons */}
      <View style={styles.quickLinks}>
        <TouchableOpacity 
          style={[styles.btnFloating, { backgroundColor: '#0f9d58' }]}
          onPress={() => Linking.openURL('https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=16923&MevzuatTur=7&MevzuatTertip=5')}
        >
          <Text style={styles.btnFloatingText}>İSG Uzmanı</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.btnFloating, { backgroundColor: '#db4437' }]}
          onPress={() => Linking.openURL('https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=18615&MevzuatTur=7&MevzuatTertip=5')}
        >
          <Text style={styles.btnFloatingText}>Hekim-DSP</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    padding: 16,
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#e0d4fc',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  headerIcon: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1b0261',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#e0d4fc'
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444746',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d8dae0',
    borderRadius: 12,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#d8dae0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#1f1f1f',
  },
  mainButton: {
    backgroundColor: '#4f3cc9',
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    elevation: 3,
    shadowColor: '#4f3cc9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  mainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  resultsContainer: {
    gap: 16,
  },
  resultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 16,
    borderTopWidth: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f4',
    paddingBottom: 12,
  },
  resultIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    overflow: 'hidden'
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f1f1f',
  },
  resultData: {
    gap: 12,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  dataLabel: {
    fontSize: 15,
    color: '#444746',
    fontWeight: '600',
    flex: 1,
  },
  dataValueColumn: {
    alignItems: 'flex-end',
    flex: 1,
  },
  dataValueFull: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  dataValuePartTime: {
    fontSize: 15,
    fontWeight: '700',
  },
  dataValueMins: {
    fontSize: 13,
    opacity: 0.8,
  },
  dataValueEmpty: {
    fontSize: 15,
    color: '#747775',
    fontStyle: 'italic',
  },
  dspMessage: {
    fontSize: 14,
    color: '#d49b00',
    fontStyle: 'italic',
    lineHeight: 20,
    textAlign: 'center',
    backgroundColor: '#fef7e0',
    padding: 12,
    borderRadius: 8,
  },
  quickLinks: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    pointerEvents: 'box-none',
  },
  btnFloating: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  btnFloatingText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  scaleControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444746',
    marginRight: 8,
  },
  scaleBtn: {
    width: 30,
    height: 30,
    backgroundColor: '#e0d4fc',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scaleBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1b0261',
    lineHeight: 20,
  },
  scaleText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1b0261',
    marginHorizontal: 10,
    minWidth: 40,
    textAlign: 'center',
  },
  shareBtn: {
    flexDirection: 'row',
    backgroundColor: '#0b57d0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  shareBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  }
});
