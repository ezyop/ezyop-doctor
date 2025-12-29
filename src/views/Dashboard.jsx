import React, { useState, useEffect,useCallback} from 'react';
import { StyleSheet, View, SafeAreaView, Text, ScrollView, TouchableOpacity, Switch, Image, Linking } from 'react-native';
import * as colors from '../assets/css/Colors';
import Icon, { Icons } from '../components/Icons'
import { regular, bold, doctor_online_status, api_url, doctor_dashboard, doctor_get_profile, home_banner, img_url, doctor_today_bookings } from '../config/Constants';
import { useNavigation, CommonActions, useFocusEffect,useRoute, } from '@react-navigation/native';
import DropShadow from "react-native-drop-shadow";
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Moment from 'moment';
import database from '@react-native-firebase/database';
import { connect } from 'react-redux';
import { updateProfilePicture } from '../actions/CurrentAddressActions';
import Loader from '../components/Loader';
import { StatusBar } from '../components/StatusBar';
import Modal from "react-native-modal";
import * as Animatable from 'react-native-animatable';
import NetInfo from "@react-native-community/netinfo";




const Dashboard = (props) => {
  const [switch_value, setSwitchValue] = useState(true);
  const [isEnabled, setIsEnabled] = useState(false);
  const navigation = useNavigation();
  const [total_booking, setTotalBookings] = useState(0);
  const [pending_booking, setPendingBookings] = useState(0);
  const [completed_booking, setCompletedBookings] = useState(0);
  const [today_bookings, setTodayBookings] = useState(0);
  const [booking_requests, setBookingRequest] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleSwitch = async (value) => {
    if (value) {
      setSwitchValue(value);
      await online_status(1);
      await saveData(1);
    } else {
      setSwitchValue(value);
      await online_status(0);
      await saveData(0);
    }
  }
  useEffect(() => {
		const checkConnection = () => {
		  NetInfo.fetch().then((state) => {
			if (!state.isConnected) {
			  navigation.navigate("NoInternet");
			}
		  });
		};
	  
		// Call the function immediately
		checkConnection();
	  
		// Set up interval to call it every 10 seconds
		const interval = setInterval(checkConnection, 10000); // 10 seconds
	  
		// Cleanup on unmount
		return () => clearInterval(interval);
	  }, []);
  /* useEffect(() => {
    important_notice()
    if (global.online_status == 1) {
      setSwitchValue(true);
    } else {
      setSwitchValue(false);
    }

    const onValueChange = database().ref(`/doctors/${global.id}`)
      .on('value', snapshot => {
        if (snapshot?.val().c_stat == 1) {
          console.log('check');
          sync(snapshot.val().c_id);
        }
      });
      
      const orderRef = database().ref(`/doctors/${global.id}`);
  
      // Listen for real-time updates on the order
      const onValueChange = orderRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if ( data?.c_stat === 1) {
          sync(data?.c_id);
        }
      });
      // Clean up the listener when the component unmounts
      return () => orderRef.off('value', onValueChange);
    }, []);



    const unsubscribe = navigation.addListener('focus', async () => {
      await get_profile();
      await dashboard();
    });
    

    return () => {
      unsubscribe();
    };
  }, []); */

  useFocusEffect(
    useCallback(() => {
      get_profile();
       dashboard();
    
      // Optionally, you can return a cleanup function if needed
      return () => {
        // Cleanup logic here, if necessary
      };
    }, [])
  ); 
  useEffect(()=>{
    if (global.online_status == 1) {
      setSwitchValue(true);
    } else {
      setSwitchValue(false);
    }
  },[])
  useEffect(() => {
    const orderRef = database().ref(`/doctors/${global.id}`);
  
    // Listen for real-time updates on the order
    const onValueChange = orderRef.on('value', (snapshot) => {
      const data = snapshot.val();
      if (data?.on_stat == 1 && data?.c_stat == 1) {
        sync(data.c_id);
      }
    });
    // Clean up the listener when the component unmounts
    return () => orderRef.off('value', onValueChange);
  }, []);

  const sync = (id) => {
    navigation.navigate("Agora", { id: id });
  }

  const get_profile = async () => {
    console.log(api_url + doctor_get_profile, { doctor_id: global.id })
    await axios({
      method: 'post',
      url: api_url + doctor_get_profile,
      data: { doctor_id: global.id }
    })
      .then(async response => {
        console.log(response.data)
        check_settings(response.data);
      })
      .catch(error => {
        console.log("wwwwwww",error)

      });
  }

  const check_settings = async (data) => {
   // alert(JSON.stringify(data))
    try {
      await AsyncStorage.setItem('profile_status', data.result.profile_status.toString());
      await AsyncStorage.setItem('document_approved_status', data.result.document_approved_status.toString());
      await AsyncStorage.setItem('hospital_id', data.result.hospital_id.toString());
      global.profile_status = await data.result.profile_status;
      global.document_approved_status = await data.result.document_approved_status;
      global.hospital_id = data.result.hospital_id;
    } catch (e) {
      console.log(e)
      alert('Sorry something went wrong');
    }
    if (data.result.profile_status == 0 || data.result.document_approved_status == 0) {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            { name: 'Settings' },
          ],
        })
      );
    }
  }

  const dashboard = async () => {
    console.log({ id: global.id })
    await axios({
      method: 'post',
      url: api_url + doctor_dashboard,
      data: { id: global.id }
    })
      .then(async response => {
        setTotalBookings(response.data.result.total_booking);
        setPendingBookings(response.data.result.pending_booking);
        setCompletedBookings(response.data.result.completed_booking);
        setBookingRequest(response.data.result.booking_requests);
        setTodayBookings(response.data.result.today_booking);

      })
      .catch(error => {
        console.log("errrr",error)
        alert('Sorry something went wrong')
      });
  }


  const online_status = async (status) => {
    setLoading(true);
    console.log({ id: global.id, online_status: status })
    await axios({
      method: 'post',
      url: api_url + doctor_online_status,
      data: { id: global.id, online_status: status }
    })
      .then(async response => {
        setLoading(false);
      })
      .catch(error => {
        setLoading(false);
        alert('Sorry something went wrong')
      });
  }

  const saveData = async (status) => {
    try {
      await AsyncStorage.setItem('online_status', status.toString());
      global.online_status = await status.toString();
    } catch (e) {
    }
  }

  const booking_request = (data) => {
    navigation.navigate('BookingRequest', { data: data })
  }

  const navigate_profile = () => {
    navigation.navigate('Profile')
  }

  const create_appointment = () => {
    navigation.navigate('CreateAppointment')
  }


 
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <Loader visible={loading} />
      <View style={{ margin: 10 }} />
      <ScrollView style={{ padding: 10 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', width: '100%', alignItems: 'center', justifyContent: 'center' }}>
          <TouchableOpacity style={{ width: '30%', justifyContent: 'center', alignItems: 'flex-start', }}>
            <Switch
              trackColor={{ false: "#767577", true: colors.theme_bg }}
              ios_backgroundColor="#3e3e3e"
              onValueChange={toggleSwitch}
              value={switch_value}
            />
          </TouchableOpacity>
          <View style={{ width: '40%' }} />
          <View style={{ width: '30%', justifyContent: 'center', alignItems: 'center' }}>
            <TouchableOpacity onPress={navigate_profile.bind(this)} style={{ width: 40, height: 40, borderWidth: 1, borderRadius: 30, borderColor: colors.theme_bg_three, backgroundColor: colors.theme_bg_three }}>
              <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 30 }} source={{ uri: img_url + props.profile_picture }} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ flexDirection: 'row', width: '100%', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: '50%', justifyContent: 'center', alignItems: 'flex-start', }}>
            <Text style={{color: colors.theme_fg_two, justifyContent: 'center', alignItems: 'center' }}>Make Online</Text>
            <Text style={{color: colors.theme_fg_two, justifyContent: 'center', alignItems: 'center' }}>to consult patients</Text>
          </View>
          <View style={{ width: '20%' }} />
          <View style={{ width: '30%', justifyContent: 'center', alignItems: 'flex-start' }}>
            {global.document_approved_status == 0 &&
              <View>
                <Text style={{color: colors.theme_fg_two, justifyContent: 'center', alignItems: 'center' }}>Update profile</Text>
                <Text style={{color: colors.theme_fg_two, justifyContent: 'center', alignItems: 'center' }}>to meet patient</Text>
              </View>
            }
          </View>
        </View>
        <View style={{ margin: 10 }} />
        <Text style={{ fontSize: 24, fontFamily: bold, color: colors.theme_fg_two, letterSpacing: 0.5 }}>Hello Dr.{global.doctor_name},</Text>
        <TouchableOpacity
            onPress={() => navigation.navigate('DoctorTodayBooking')} // <- Replace with your screen name
            style={styles.bannerContainer}
          >
            <View style={styles.bannerContent}>
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>Your Today's Bookings</Text>
                <Text style={styles.bannerSubtitle}>Tap to view your scheduled appointments</Text>
              </View>
              {/* <ArrowRight color="#fff" size={28} /> */}
            </View>
          </TouchableOpacity>
        <View style={{ margin: 10 }} />
        <View style={{ flexDirection: 'row', width: '100%' }}>
          <View style={{ width: '50%' }}>
            <Text style={{ fontFamily: bold, fontSize: 18, color: colors.theme_fg_two, alignSelf: 'flex-start' }}>Your Reports</Text>
          </View>
          {/* <TouchableOpacity onPress={create_appointment} style={{ width: '50%', justifyContent: 'center', alignItems: 'flex-end' }}>
            <Icon type={Icons.Ionicons} name="add" style={{ fontSize: 30, fontFamily: bold, color: colors.theme_fg }} />
          </TouchableOpacity> */}
        </View>
        <View style={{ margin: 5 }} />
        <View style={{ flexDirection: 'row' }}>
          <View style={{ width: '50%', padding: 5 }}>
          <DropShadow
            style={{
              margin: 10,
              shadowColor: "#000",
              elevation:4,
              shadowOffset: {
                width: 5,
                height: 5,
              },
              shadowOpacity: 0.2,
              shadowRadius: 5,
            }}
          >
          
              <View style={{ padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#871848', borderRadius:10 }}>
              <Icon type={Icons.Ionicons} name="list" style={{ fontSize: 30, fontFamily: bold, color: colors.theme_fg_three }} />
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 20, fontFamily: bold, color: colors.theme_fg_three }}>
                {total_booking}
              </Text>
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 12, fontFamily: bold, color: colors.theme_fg_three }}>
                Total Bookings
              </Text>
              </View>
            </DropShadow>
          </View>
          <View style={{ width: '50%', padding: 5 }}>
          <DropShadow
            style={{
              margin:10,
              shadowColor: "#000",
              elevation: 4,
              shadowOffset: {
                width: 5,
                height: 5,
              },
              shadowOpacity: 0.2,
              shadowRadius: 5,
            }}
          >
            
              <View style={{ padding: 20,  alignItems: 'center', justifyContent: 'center', backgroundColor: '#036b47', borderRadius:10 }}>
              <Icon type={Icons.Feather} name="check-circle" style={{ fontSize: 30, fontFamily: bold, color: colors.theme_fg_three }} />
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 20, fontFamily: bold, color: colors.theme_fg_three }}>
                {completed_booking}
              </Text>
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 12, fontFamily: bold, color: colors.theme_fg_three }}>
                Completed
              </Text>
              </View>
            </DropShadow>
          </View>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ width: '50%', padding: 5 }}>
          <DropShadow
            style={{
              margin: 10,
              elevation:4,
              shadowColor: "#000",
              shadowOffset: {
                width: 5,
                height: 5,
              },
              shadowOpacity: 0.2,
              shadowRadius: 5,
            }}
          >
              <View style={{ padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0B6076', borderRadius:10 }}>
             
              <Icon type={Icons.Entypo} name="add-to-list" style={{ fontSize: 30, fontFamily: bold, color: colors.theme_fg_three }} />
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 20, fontFamily: bold, color: colors.theme_fg_three }}>
                {today_bookings}
              </Text>
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 12, fontFamily: bold, color: colors.theme_fg_three }}>
                Today Bookings
              </Text>
              </View>
            </DropShadow>
          </View>
          <View style={{ width: '50%', padding: 5 }}>
          <DropShadow
            style={{
              margin: 10,
              elevation:4,
              shadowColor: "#000",
              shadowOffset: {
                width: 5,
                height: 5,
              },
              shadowOpacity: 0.2,
              shadowRadius: 5,
            }}
          >
              <View style={{ padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#b35702', borderRadius:10 }}>
            
              <Icon type={Icons.MaterialIcons} name="pending-actions" style={{ fontSize: 30, fontFamily: bold, color: colors.theme_fg_three }} />
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 20, fontFamily: bold, color: colors.theme_fg_three }}>
                {pending_booking}
              </Text>
              <View style={{ margin: 2 }} />
              <Text style={{ fontSize: 12, fontFamily: bold, color: colors.theme_fg_three }}>
                Today Pendings
              </Text>
              </View>
            </DropShadow>
          </View>
        </View>
        <View style={{ margin: 5 }} />
        <Text style={{ fontFamily: bold, fontSize: 18, color: colors.theme_fg_two, alignSelf: 'flex-start' }}>Pending For Approval</Text>
        <View style={{ margin: 10 }} />
        {booking_requests.length == 0 ?
          <Text style={{ fontFamily: bold, textAlign: 'center', marginTop: '10%' }}>No bookings received yet.</Text>
          :
          <ScrollView
            vertical={true}
            showsHorizontalScrollIndicator={false}
            pagingEnabled={true} >
            {booking_requests.map((item) => {
              return (
                <DropShadow
                style={{
                  margin: 10,
                  elevation:4,
                  shadowColor: "#000",
                  shadowOffset: {
                    width: 5,
                    height: 5,
                  },
                  shadowOpacity: 0.2,
                  shadowRadius: 2,
                }}
              >
                <View style={{  padding: 10, margin:5, width: 300, height: 140,  borderRadius:10, backgroundColor:colors.theme_fg_three }}>
                  <TouchableOpacity onPress={booking_request.bind(this, item)}>
                    <Text style={{ fontSize: 16, color: colors.theme_fg_two, fontFamily: bold }}>{item.customer_name}</Text>
                    <View style={{ margin: 2 }} />
                    <View style={{ borderLeftWidth: 4, borderColor: colors.theme_bg, padding: 10 }}>
                      <Text numberOfLines={1} style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{item.title}</Text>
                      <View style={{ margin: 4 }} />
                      <View style={{ flexDirection: 'row' }}>
                        <Icon type={Icons.AntDesign} name="clockcircleo" style={{ fontSize: 20, fontFamily: bold, color: colors.theme_fg }} />
                        <View style={{ margin: 4 }} />
                        <Text style={{ fontSize: 12, color: colors.theme_fg_two, fontFamily: bold }} >{Moment(item.start_time).format('DD MMM-YYYY hh:mm A')}</Text>
                      </View>
                      <View style={{ margin: 2 }} />
                      <Text style={{ fontSize: 10, color: colors.theme_fg, fontFamily: bold }} >( Appointment Date )</Text>
                    </View>
                  </TouchableOpacity>
                  </View>
                </DropShadow>
              );
            })}
            <View style={{margin:40 }} />
          </ScrollView>
        }
        <View style={{ margin: 50 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,   
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '98%',
    backgroundColor:colors.warning_background,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 10, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, 
    shadowRadius: 5 
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color:'red'
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color:'grey',
    color:colors.theme_bg_two
  },
  bannerContainer: {
    width: '100%',
    height: 120,
    borderRadius: 16,
    backgroundColor: '#007bff', // blue gradient-ish background
    padding: 16,
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    marginTop:20
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 20,
    marginBottom: 4,
    fontFamily: bold,
  },
  bannerSubtitle: {
    color: '#f0f0f0',
    fontSize: 14,
    fontFamily: regular,
  }
});

function mapStateToProps(state) {
  return {
    profile_picture: state.current_location.profile_picture,
  };
}

const mapDispatchToProps = (dispatch) => ({
  updateProfilePicture: (data) => dispatch(updateProfilePicture(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Dashboard);
