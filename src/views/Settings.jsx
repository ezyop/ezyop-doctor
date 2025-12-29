import React, { useState, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import * as colors from '../assets/css/Colors';
import { api_url, bold, doctor_get_profile } from '../config/Constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from '../components/StatusBar';
import axios from 'axios';

const Settings = () =>{
  const navigation = useNavigation();
  const [profile_status, setProfileStatus] = useState(0);
  const [document_update_status, setDocumentUpdateStatus] = useState(0); 

  const profile = () => {
    navigation.navigate("Profile")
  }

  const document_upload = () => {
    navigation.navigate("Documents")
  }

   const refresh = () => {
    if(profile_status == 1 && document_approved_status == 1){
    navigation.navigate("Home")}
    else{
      alert('please upload all the details and wait the admin will approve your documents')
    }
  }

  const get_profile = async () => {
    await axios({
      method: 'post',
      url: api_url + doctor_get_profile,
      data: { doctor_id: global.id }
    })
      .then(async response => {
        console.log(response.data)
        if(response.data.result.profile_status == 1 &&response.data.result.document_approved_status === 1){
          navigation.dispatch(
          CommonActions.reset({
              index: 0,
              routes: [
                { name: 'Home' },
              ],
            })
          );
        }
        else{
          alert('please upload all the details and wait the admin will approve your documents')
        }
      })
      .catch(error => {
        alert('Sorry something went wrong');
      });
  }

  useEffect( () => {
    const unsubscribe = navigation.addListener('focus', async () => {
      await get_profile();
    });
    return unsubscribe;
  },[]); 



  return(
  	<SafeAreaView style={styles.container}>
      <StatusBar />
      <ScrollView style={{ padding:10 }} showsVerticalScrollIndicator={false}>
        <View style={{color:colors.theme_bg}}>

        </View>
      <View style={{ padding: 20,backgroundColor:colors.lite_bg,borderTopLeftRadius:50,borderTopRightRadius:50,}}>
      <View style={{ margin:50 }}/>
          <TouchableOpacity onPress={profile}  style={styles.button}>
            <Text style={{ color:colors.theme_fg_three, fontFamily:bold, fontSize:14}}>Add your Profile</Text>
          </TouchableOpacity>
          <View style={{ margin:10 }}/>
          <TouchableOpacity onPress={document_upload}  style={styles.button}>
            <Text style={{ color:colors.theme_fg_three, fontFamily:bold, fontSize:14}}>Add your Documents</Text>
          </TouchableOpacity>
          <View style={{ margin:10 }}/>
          <TouchableOpacity onPress={get_profile}  style={styles.button}>
            <Text style={{ color:colors.theme_fg_three, fontFamily:bold, fontSize:14}}>Refresh</Text>
          </TouchableOpacity>
          <View style={{ margin:10 }}/>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  button: {
    padding:10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor:colors.theme_bg,
  },
});

export default Settings;