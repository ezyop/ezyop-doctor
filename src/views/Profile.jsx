import React, { useState, useEffect } from 'react';
import {  Text, StyleSheet, SafeAreaView, ScrollView, View, Image, TouchableOpacity } from 'react-native';
import { bold, regular, height_20, doctor_get_profile, api_url, img_url } from '../config/Constants';
import * as colors from '../assets/css/Colors';
import axios from 'axios';
import Loader from '../components/Loader';
import DropShadow from "react-native-drop-shadow";
import { useNavigation } from '@react-navigation/native';
import Icon, { Icons } from '../components/Icons';
import { connect } from 'react-redux'; 
import { updateProfilePicture } from '../actions/CurrentAddressActions';
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';
import ContentLoader from "react-native-easy-content-loader";



const Profile = (props) => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [profile_result, setProfileResult] = useState('');
  const [doctor_name, setDoctorName] = useState('');
  const [phone_number, setPhone_number] = useState('');
  const [email, setEmail] = useState('');
  const [specialist, setSpecialist] = useState('');
  const [qualification, setQualification] = useState('');
  const [experience, setExperience] = useState('');
  const [gender, setGender] = useState('');
  const [sub_specialist, setSubSpecialist] = useState(""); 
  const [additional_qualification, setAddQualification] = useState(""); 
  const [unique_code, setUniqueCode] = useState(""); 

  useEffect( () => {
    const unsubscribe = navigation.addListener('focus', async () => {
      get_profile();
    });
    return unsubscribe;
  },[]); 

  const get_profile = async() => {
    console.log(api_url + doctor_get_profile)
    console.log({ doctor_id:global.id })
    setLoading(true);
    await axios({
      method: 'post', 
      url: api_url + doctor_get_profile,
      data:{ doctor_id:global.id }
    })
    .then(async response => {
      setLoading(false);
      setProfileResult(response.data.result);
      setDoctorName(response.data.result.doctor_name);
      setPhone_number(response.data.result.phone_number);
      setEmail(response.data.result.email);
      setGender(response.data.result.gender);
      setSpecialist(response.data.result.specialist_name);
      setQualification(response.data.result.qualification);
      setExperience(response.data.result.experience);
      setSubSpecialist(response.data.result.sub_specialist); 
      setAddQualification(response.data.result.additional_qualification); 
      setUniqueCode(response.data.result.unique_code);
    })
    .catch(error => {
      setLoading(false);
      alert('Sorry something went wrong');
    });
  }

  const profile_edit = () =>{
    navigation.navigate('ProfileInfo')
  }

  const qualification_edit = () =>{
    navigation.navigate('QualificationInfo')
  }

    return(
        <SafeAreaView>
      <StatusBar />
      <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      > 
      <ContentLoader 
          avatar
          aShape='square'
          aSize={20}
          pRows={2}
          pHeight={[8, 8, 20]}
          pWidth={['90%', 70, 100]}
          listSize={5}
          loading={loading}>
        <ScrollView showsVerticalScrollIndicator={false}>
        <Loader visible={loading}/>
          <View style={{height:height_20, backgroundColor:colors.theme_bg}}>
            <View style={{padding:10,marginTop:10}}>
            <DropShadow
              style={{
              width:'100%', 
              padding:5, 
              shadowColor: "#000",
              alignItems:'center', justifyContent:'center',
              shadowOffset: {
                width: 5,
                height: 5,
              },
              shadowOpacity: 0.2,
              shadowRadius: 5,
            }}
          > 
            
                <View style={{ width:'98%',backgroundColor:colors.theme_bg_three, borderColor: colors.light_grey,paddingBottom:20, position:'absolute', top:70,borderRadius:10, borderWidth:1}}>
                <View style={{ margin:20 }}/>
                <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'center'}}>
                  <Text style={{fontSize:20, color:colors.theme_fg_two,fontFamily:bold, textAlign:'center'}}>{doctor_name}</Text>
                </View>
                <View style={{ margin:2 }}/>
                <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'center'}}>
                  <Text style={{fontSize:14, color:colors.theme_fg_two,fontFamily:regular, textAlign:'center'}}>{email}</Text>
                </View>
                <View style={{ margin:2 }}/>
                <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'center'}}>
                  <Text style={{fontSize:14, color:colors.theme_fg_two,fontFamily:regular, textAlign:'center'}}>Your Unique Code - {unique_code}</Text>
                </View> 
                </View>
                
                <View style={{ margin:10 }}/>
              </DropShadow>
            </View>
          </View>
          <View style={{ margin:40 }}/>
            <View style={{padding:10}}>
            <DropShadow
                 style={{
                  margin:10,
              shadowColor: "#000",
              borderRadius: 10,
              shadowOffset: {
                width: 5,
                height: 5,
              },
              shadowOpacity: 0.2,
              shadowRadius: 5,
            }}
          > 

            <View style={{borderRadius:10,backgroundColor:colors.theme_fg_three }} >
                <View style={{ paddingLeft:10, paddingRight:10, marginLeft:5, marginRight:5, backgroundColor:colors.theme_bg_three, borderColor: colors.light_grey }}>
                <View style={{ margin:10 }}/>
                <View style={{ flexDirection:'row', width:'100%'}}>
                  <View style={{ width:'80%'}}>
                  <Text style={{fontSize:14, fontFamily:bold, color: colors.theme_fg_two}}>Profile Info</Text>
                  </View>
                  <TouchableOpacity onPress={profile_edit} style={{ width:'20%', alignItems:'flex-end'}}>
                    <Icon type={Icons.FontAwesome} name='edit' color={colors.theme_fg_two} style={{ fontSize:20 }} />
                  </TouchableOpacity>
                </View>
                </View>
                <View style={{ margin:5 }}/>
                <View style={{ padding:10}}>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Doctor Name</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    <View style={{ width:'55%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>Dr.{doctor_name}</Text>
                    </View>
                  </View>
                  <View style={{ margin:5 }}/>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Phone Number</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    <View style={{ width:'50%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>{phone_number}</Text>
                    </View>
                  </View>
                  <View style={{ margin:5 }}/>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Email</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    <View style={{ width:'50%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>{email}</Text>
                    </View>
                  </View>
                  </View>
                  </View>
                </DropShadow>
              </View>
              <View style={{padding:10}}>
              <DropShadow
              style={{
              margin:5,
              shadowColor: "#000",
              borderRadius: 10,
              shadowOffset: {
                width: 5,
                height: 5,
              },
              shadowOpacity: 0.2,
              shadowRadius: 5,
            }}
            >  
              
                <View style={{paddingTop:10,paddingLeft:10, paddingRight:10, marginLeft:5, marginRight:5, backgroundColor:colors.theme_bg_three, borderColor: colors.light_grey, borderWidth:1, borderRadius:10}}>
                <View style={{ margin:3 }}/>
                <View style={{ flexDirection:'row', width:'100%'}}>
                  <View style={{ width:'80%'}}>
                  <Text style={{fontSize:14, fontFamily:bold, color: colors.theme_fg_two}}>Qualification Info</Text>
                  </View>
                  <TouchableOpacity onPress={qualification_edit} style={{ width:'20%', alignItems:'flex-end'}}>
                    <Icon type={Icons.FontAwesome} name='edit' color={colors.theme_fg_two} style={{ fontSize:20 }} />
                  </TouchableOpacity>
                </View>
                <View style={{ margin:5 }}/>
                <View style={{ padding:10}}>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Specialist</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    {specialist != null &&
                      <View style={{ width:'50%', alignItems:'flex-start' }}>
                        <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>{specialist}</Text>
                      </View>
                    }
                    {specialist == null &&
                      <View style={{ width:'55%', alignItems:'flex-start' }}>
                        <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>Add specialist</Text>
                      </View>
                    }
                  </View>
                  <View style={{ margin:5 }}/>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Sub Specialist</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    {sub_specialist != null &&
                      <View style={{ width:'50%', alignItems:'flex-start' }}>
                        <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>{sub_specialist}</Text>
                      </View>
                    }
                    {sub_specialist == null &&
                      <View style={{ width:'55%', alignItems:'flex-start' }}>
                        <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>Add sub-specialist</Text>
                      </View>
                    }
                  </View>
                  <View style={{ margin:5 }}/>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Qualification</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    <View style={{ width:'50%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>{qualification}</Text>
                    </View>
                  </View>
                  <View style={{ margin:5 }}/>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Experience</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    <View style={{ width:'50%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>{experience}yrs</Text>
                    </View>
                  </View>
                  <View style={{ margin:5 }}/>  
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Gender</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    {gender == 1 &&
                      <View style={{ width:'50%', alignItems:'flex-start' }}>
                        <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>Male</Text>
                      </View>
                    }
                    {gender == 2 &&
                      <View style={{ width:'55%', alignItems:'flex-start' }}>
                        <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>Female</Text>
                      </View> 
                    }
                    {gender == null &&
                      <View style={{ width:'55%', alignItems:'flex-start' }}>
                        <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>Add gender</Text>
                      </View> 
                    }
                  </View> 
                  <View style={{ margin:5 }}/>
                  <View style={{ flexDirection:'row', width:'100%' }}>
                    <View style={{ width:'45%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:regular, color: colors.theme_fg_two }}>Additional Qualification</Text>
                    </View>
                    <View style={{ width:'5%', alignItems:'center' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>:</Text>
                    </View>
                    <View style={{ width:'50%', alignItems:'flex-start' }}>
                      <Text style={{ fontSize:14, fontFamily:bold, color: colors.theme_fg_two }}>{additional_qualification}</Text>
                    </View>
                  </View> 
                  </View>
                  </View>
                </DropShadow>
              </View>
           
          <View style={{ marging:10}}/>

          <View style={{ flexDirection:'row', padding:10, width:'100%', justifyContent:'center', alignItems:'center', position:'absolute', top:40}}>
            <View style={{ width:'20%',justifyContent:'center', alignItems:'center' }}>
              <Image style={{ height: 70, width: 70, borderRadius:50 }} source={{ uri: img_url+props.profile_picture}} />
            </View>  
          </View>
          <Loader visible={loading} />
          </ScrollView>
          </ContentLoader>
          </Animatable.View>
        </SafeAreaView>
    )
 
} 

const styles = StyleSheet.create({
  verticleLine: {
    height: '80%',
    width: 2,
    backgroundColor:colors.theme_fg_two,
    marginTop:5,
    marginRight:15,
  },
 
});

function mapStateToProps(state){
  return{
    profile_picture : state.current_location.profile_picture,
  };
}

const mapDispatchToProps = (dispatch) => ({
  updateProfilePicture: (data) => dispatch(updateProfilePicture(data)),
});

export default connect(mapStateToProps,mapDispatchToProps)(Profile);