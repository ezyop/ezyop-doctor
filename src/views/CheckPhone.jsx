import React, { useState, useRef }  from 'react';
import { StyleSheet, View, SafeAreaView, Text, ScrollView, TouchableOpacity, Keyboard } from 'react-native';
import * as colors from '../assets/css/Colors';
import { regular, bold, api_url, doctor_check_phone } from '../config/Constants';
import PhoneInput from 'react-native-phone-input';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import Loader from '../components/Loader'; 
import { StatusBar } from '../components/StatusBar';

const CheckPhone = () => {

  const navigation = useNavigation();
  const phone_ref = useRef(null);
  const [loading, setLoading] = useState(false);
  const [validation,setValidation] = useState(false); 

  

  const phone_reference = async() => {
    await setTimeout(() => {
      phone_ref.current.focus();
    }, 200);
  }

  const check_validation = async() => {
    Keyboard.dismiss();
    if('+'+phone_ref.current.getCountryCode() == phone_ref.current.getValue()){
      await setValidation(false);
      alert('Please enter your phone number')
    }else if(!phone_ref.current.isValidNumber()){
      await setValidation(false);
      alert('Please enter valid phone number')
    }else{
      await setValidation(true);
      check_phone_number( phone_ref.current.getValue() )
    }
  }

  const check_phone_number = async (phone_with_code) => {
    console.log("Checking phone number:", phone_with_code, api_url + doctor_check_phone);
    setLoading(true);
  
    try {
      const response = await axios({
        method: 'post',
        url: api_url + doctor_check_phone,
        data: { phone_with_code: phone_with_code }
      });
  
      setLoading(false);
      console.log("API Response:", response.data);
  
      if (response.data.result.is_available == 1) {
        console.log("Phone is available. Navigating to Password screen.");
        navigation.navigate('Password', { phone_with_code });
      } else {
        console.log("Phone not available. Showing alert.");
        alert("This phone number is not registered. Please Contact Admin.");
        // Do NOT navigate to OTP screen
      }
    } catch (error) {
      setLoading(false);
      console.log("API Error:", error);
      alert(error);
    }
  };
  
return (
  <SafeAreaView style={styles.container}>
      <StatusBar />
    <Loader visible={loading}/>
    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
      <View style={{ margin:20 }}/>
      <Text style={{ fontSize:20, color:colors.theme_fg_two, fontFamily:bold}}>Enter your phone number</Text>
      <View style={{ margin:10 }}/>
      <View style={styles.textFieldcontainer}>
        <PhoneInput ref={phone_ref} style={{ borderColor:colors.theme_fg_two, color: colors.theme_fg_two }} flagStyle={styles.flag_style}  initialCountry="in" offset={10} textStyle={styles.country_text} textProps={{ placeholder: "Enter your phone number", placeholderTextColor : colors.theme_fg_two }} autoFormat />
      </View>
      <View style={{ margin:20 }}/>
     
      <TouchableOpacity  onPress={check_validation}  style={styles.button}>
        <Text style={{ color:colors.theme_fg_three, fontFamily:bold, fontSize:14}}>Continue</Text>
      </TouchableOpacity>
      <View style={{ margin:10 }}/>
    </ScrollView>
  </SafeAreaView>
);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    padding: 20,
  },
  textFieldcontainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginTop: 5,
    marginBottom: 5,
    height: 45
  },
  button: {
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor:colors.theme_bg
  },
  flag_style:{
    width: 38, 
    height: 24
  },
  country_text:{
    flex: 1,
    padding: 12,
    borderRadius: 10,
    height: 45,
    backgroundColor:colors.theme_bg_three,
    color: colors.theme_fg_two,
    fontFamily: regular,
    fontSize: 12
  },
});

export default CheckPhone;