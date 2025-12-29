import React, { useState, useEffect ,useRef,useCallback} from "react";
import {
  StyleSheet,
  View,
  Image,
  Text,
  Alert,
  Linking,
  Platform,
  PermissionsAndroid,
} from "react-native";
import {
  bold,
  logo_with_name,
  api_url,
  doctor_app_settings,
  app_name,
  GOOGLE_KEY,
  LATITUDE_DELTA,
  LONGITUDE_DELTA
} from "../config/Constants";
import { useNavigation, CommonActions,useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import PushNotificationIOS from "@react-native-community/push-notification-ios";
import PushNotification, { Importance } from "react-native-push-notification";
import * as colors from "../assets/css/Colors";
import { promptForEnableLocationIfNeeded } from 'react-native-android-location-enabler';
import Geolocation from "@react-native-community/geolocation";
import { connect } from "react-redux";
import {
  updateCurrentAddress,
  updateCurrentLat,
  updateCurrentLng,
  currentTag,
  updateProfilePicture,
  updateAddress,
} from "../actions/CurrentAddressActions";
import { StatusBar } from '../components/StatusBar';
import { addEventListener } from "@react-native-community/netinfo";
import {Animated} from "react-native";
import messaging from '@react-native-firebase/messaging';



const Splash = (props) => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [poweredByText, setPoweredByText] = useState('');
  const [companyText, setCompanyText] = useState('');
  const [hasTyped, setHasTyped] = useState(false); // Track if typing has already completed
  const scaleAnim = useRef(new Animated.Value(0)).current; 

  const poweredBy = 'Powered by ';
  const companyName = 'Menpani Technology';
  const typingDelay = 10; // Delay between each character
  let dropDownAlertRef = useRef();

  useFocusEffect(
    useCallback(() => {
      animation_loading()
      animateLogo();
      return () => {
       
      };
    }, [])
  );

 
  useEffect(() => {
    const unsubscribe = addEventListener(state => {
      if (state.isConnected == true) {
        //check_data();
      } else {
        dropDownAlertRef({
          type: dropDownAlertRef.Error,
          title: strings.internet_connection_error,
          message: strings.please_enable_your_internet_connection,
        });
        console.log("0")
      }
    });
    unsubscribe();
  }, []); 

  const animation_loading=()=>{
    if (hasTyped) return;
      let index = 0;
      const animatePoweredBy = () => {
          setPoweredByText((prev) => prev + poweredBy[index]);
          index++;
          if (index < poweredBy.length) {
              setTimeout(() => {
                  requestAnimationFrame(animatePoweredBy);
              }, typingDelay);
          } else {
              animateCompanyName();
          }
      };
      animatePoweredBy();
  }
  const animateLogo = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start();
  };
  const animateCompanyName = () => {
      let index = 0;
      const animate = () => {
          setCompanyText((prev) => prev + companyName[index]);
          index++;
          if (index < companyName.length) {
              setTimeout(() => {
                  requestAnimationFrame(animate);
              }, typingDelay);
          } else {
              setHasTyped(true);
              checkToken(); // Call your function after typing completes
          }
      };
      animate();
  };

  const channel_create = () => {
    PushNotification.createChannel(
      {
        channelId: "medical_application", // (required)
        channelName: "Booking", // (required)
        channelDescription: "Medical Booking Solution", // (optional) default: undefined.
        importance: Importance.HIGH, // (optional) default: Importance.HIGH. Int value of the Android notification importance
        vibrate: true, // (optional) default: true. Creates the default vibration pattern if true.
      },
      (created) => console.log(`createChannel returned '${created}'`) // (optional) callback returns whether the channel was created, false means it already existed.
    );
  };

  const configure = async () => {
    const fcmToken = await messaging().getToken();
    if (fcmToken) {
      global.fcm_token = fcmToken;
      console.log('fcm_token:' + fcmToken);
    }else{
      Alert.alert('Sorry unable to get your token');
    }
  }
 

  const check_data = async() => {
    console.log("2")
    if (Platform.OS == "android") {
      call_settings();
     // global.fcm_token = '123456'
    } else {
      global.fcm_token = '123456'
      call_settings();
    }
  }
  const checkToken = async () => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Received foreground notification:', remoteMessage);
      // Handle the notification, show an alert or local notification if needed
    });
    if(Platform.OS=='android'){
      try {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    
        if (enabled) {
          const fcmToken = await messaging().getToken();
          if (fcmToken) {
            console.log('fcm_token:' + fcmToken);
            global.fcm_token = fcmToken;
            call_settings();
          } else {
            Alert.alert(strings.sorry_unable_to_get_your_token);
          }
        } else {
          Alert.alert(strings.sorry_permission_denied);
        }
      } catch (error) {
        console.error('FCM token retrieval error:', error);
        Alert.alert(strings.sorry_unable_to_get_your_token);
      }
    }
  }

  const call_settings = async () => {
    console.log(api_url + doctor_app_settings)
    axios({
      method: "get",
      url: api_url + doctor_app_settings,
    })
      .then(async (response) => {
        channel_create();
        saveData(response.data.result);
      })
      .catch((error) => {
        console.log(error)
        alert("Sorry something went wrong");
      });
  };

  const saveData = async (data) => {
    const id = await AsyncStorage.getItem("id");
    const doctor_name = await AsyncStorage.getItem("doctor_name");
    const phone_number = await AsyncStorage.getItem("phone_number");
    const phone_with_code = await AsyncStorage.getItem("phone_with_code");
    const email = await AsyncStorage.getItem("email");
    const online_status = await AsyncStorage.getItem("online_status");
    const profile_status = await AsyncStorage.getItem("profile_status");
    const document_update_status = await AsyncStorage.getItem(
      "document_update_status"
    );
    const document_approved_status = await AsyncStorage.getItem(
      "document_approved_status"
    );
    const hospital_id = await AsyncStorage.getItem("hospital_id");
    const profile_picture = await AsyncStorage.getItem("profile_picture");

    global.app_name = data.app_name;
    global.currency = data.default_currency;
    global.user_type = data.user_type;
    global.admin_contact_number = data.contact_number;
    global.delivery_charge = data.delivery_charge;
    global.mode = data.mode;
    global.profile_status = profile_status;
    global.document_update_status = document_update_status;
    global.document_approved_status = document_approved_status;
    global.hospital_id = hospital_id;
    props.updateProfilePicture(profile_picture);
    if (id !== null) {
      global.id = id;
      global.doctor_name = doctor_name;
      global.phone_number = phone_number;
      global.phone_with_code = phone_with_code;
      global.email = email;
      global.online_status = online_status;

      await props.updateProfilePicture(profile_picture);
      
      global.hospital_id = hospital_id;
      check_location();
    } else {
      
      global.id = 0;
      check_location();
    }
  };
  const check_location = async () => {
    if (Platform.OS === 'android') {
      try {
        // Check if permission is already granted
        const isGranted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
  
        if (!isGranted) {
          // If not granted, prompt the user for permission
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: "Location Access Required",
                message:
                  app_name +
                  " needs to Access your location.",
                  buttonPositive: "Allow Location", // Custom positive button text
            }
          );
  
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            await getInitialLocation();
          } else {
            console.log('Permission denied');
            // Alert the user that permission is required
            Alert.alert(
              'Location Permission Required',
              'The app needs location access to function correctly. You can enable it from the app settings.',
              [
                /* {
                  text: 'Cancel',
                  onPress: () => console.log('Permission denied, user canceled'),
                  style: 'cancel',
                }, */
                {
                  text: 'Open Settings',
                  onPress: () => Linking.openSettings(),
                },
              ]
            );
            navigation.navigate('LocationEnable');
          }
        } else {
          console.log('getint')
          // If permission is already granted
          await getInitialLocation();
        }
      } catch (err) {
        console.log(err);
        //navigation.navigate('LocationEnable');
      }
    } else {
      await getInitialLocation();
    }
  };

  // const check_location = async () => {
    
  //   if (Platform.OS === "android") {
  //     promptForEnableLocationIfNeeded({
  //       interval: 10000,
  //       fastInterval: 5000,
  //     })
  //       .then(async (data) => {
  //         try {
  //           const granted = await PermissionsAndroid.request(
  //             PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  //             {
  //               title: "Location Access Required",
  //               message:
  //                 app_name +
  //                 " needs to Access your location.",
  //                 buttonPositive: "Allow Location", // Custom positive button text
  //             }
  //           );
  //           if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  //             await getInitialLocation();
  //           } else {
  //             alert("Sorry unable to fetch your location");
  //           }
  //         } catch (err) {
  //           navigation.navigate("LocationEnable");
  //         }
  //       })
  //       .catch((err) => {
  //         navigation.navigate("LocationEnable");
  //       });
  //   } else {
  //     await getInitialLocation();
  //   }
  // };

  const getInitialLocation = async () => {
    Geolocation.getCurrentPosition(async (position) => {
      
      let location = position.coords;
      
      let region = {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA
      }
      await props.updateCurrentAddress(region);
      await props.updateCurrentLat(location.latitude);
      await props.updateCurrentLng(location.longitude);
      await props.currentTag("Live");
      navigate_app();
    }, error => navigation.navigate('LocationEnable'),
      { enableHighAccuracy: false, timeout: 10000 });
  }

  /* const onRegionChange = async (value) => {
    //props.addCurrentAddress('Please wait...')
    fetch(
      "https://maps.googleapis.com/maps/api/geocode/json?address=" +
        value.latitude +
        "," +
        value.longitude +
        "&key=" +
        GOOGLE_KEY
    )
      .then((response) => response.json())
      .then(async (responseJson) => {
        if (responseJson.results[0].formatted_address != undefined) {
          let address = await responseJson.results[0].formatted_address;
          await props.updateCurrentAddress(address);
          await props.updateCurrentLat(value.latitude);
          await props.updateCurrentLng(value.longitude);
          await props.currentTag("Live");

          navigate_app();
        } else {
          alert("Sorry something went wrong");
        }
      });
  }; */

  const navigate_app = async () => {
    if (global.id) {
      console.log("test");
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Home" }],
        })
      );
    } else {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "LoginHome" }],
        })
      );
    }
  };

  return (
    <View style={styles.background}>
      <StatusBar />
      <View style={styles.logo_container}>
      <Animated.Image
          source={logo_with_name}
          style={[
            styles.logo,
            {
              transform: [{ scale: scaleAnim }], // Apply scale animation
            },
          ]}
        />   
      </View>
      <View style={{margin:10}}/>
      <Text style={styles.spl_text}>Doctor Application</Text>
        
    </View>
  );
};

const styles = StyleSheet.create({
  background: {
    height: "100%",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.theme_fg_three,
  },
  
  typingText: {
    fontSize: 14,
    fontFamily: 'regular',
    color: '#000', // Replace with colors.theme_fg_two
    letterSpacing: 1,
},
  logo_container: {
    height: 270,
    width: 270,
  },
  logo: {
    height: undefined,
    width: undefined,
    flex: 1,
  },
  spl_text: {
    fontFamily: bold,
    fontSize: 20,
    color: colors.theme_fg,
    letterSpacing: 2,
  },
  boldText: {
    fontSize: 16,
    fontFamily: bold,
    color: '#000', // Replace with colors.theme_fg_two
    letterSpacing: 1,
},
});

function mapStateToProps(state) {
  return {
    current_address: state.current_location.current_address,
    current_lat: state.current_location.current_lat,
    current_lng: state.current_location.current_lng,
    current_tag: state.current_location.current_tag,
    profile_picture: state.current_location.profile_picture,
    address: state.current_location.address,
  };
}

const mapDispatchToProps = (dispatch) => ({
  updateCurrentAddress: (data) => dispatch(updateCurrentAddress(data)),
  updateCurrentLat: (data) => dispatch(updateCurrentLat(data)),
  updateCurrentLng: (data) => dispatch(updateCurrentLng(data)),
  currentTag: (data) => dispatch(currentTag(data)),
  updateTaxList: (data) => dispatch(updateTaxList(data)),
  updateProfilePicture: (data) => dispatch(updateProfilePicture(data)),
  updateAddress: (data) => dispatch(updateAddress(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Splash);
