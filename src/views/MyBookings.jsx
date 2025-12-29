import React, { useState, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, Text, ScrollView, TouchableOpacity, FlatList, TextInput } from 'react-native';
import * as colors from '../assets/css/Colors';
import { regular, bold, doctor_get_bookings, api_url } from '../config/Constants';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import DropShadow from "react-native-drop-shadow";
import Moment from 'moment';
import Loader from '../components/Loader';
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';
import NetInfo from "@react-native-community/netinfo";



const MyBookings = () => {
  const navigation = useNavigation();
  const [booking_list, setBookingList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      get_bookings();
    });
    return unsubscribe;
  }, []);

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

  const get_bookings = async () => {
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + doctor_get_bookings,
      data: { doctor_id: global.id }
    })
      .then(async response => {
        console.log(response.data.result.waiting_for_confirmation)
        setBookingList(response.data.result)
        setLoading(false);
      })
      .catch(error => {
        console.log(error)
        setLoading(false);
        alert('Sorry something went wrong');
      });
  }

  const booking_details = (data) => {
    console.log(data)
    if (data.slug == 'waiting_for_confirmation') {
      navigation.navigate('BookingRequest', { data: data })
    } else {
      navigation.navigate('MyBookingDetails', { data: data })
    }
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={booking_details.bind(this, item)} activeOpacity={1} style={{ padding: 3 }}>
      <DropShadow
        style={{
          margin: 10,
          justifyContent: 'center', alignItems: 'center',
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

        <View style={{ padding: 10, borderRadius: 10, backgroundColor: colors.theme_fg_three }}>
          <Text style={{ fontSize: 16, color: colors.theme_fg_two, fontFamily: bold }}>{item.customer_name}</Text>
          <View style={{ margin: 4 }} />
          <View style={{ flexDirection: 'row' }}>
            <View style={{ width: '20%', alignItems: 'center', justifyContent: 'center' }} >
              <Text style={{ fontSize: 12, color: colors.theme_fg_two, fontFamily: bold }}>{Moment(item.start_time).format('MMM')}</Text>
              <Text style={{ fontSize: 20, color: colors.theme_fg, fontFamily: bold }}>{Moment(item.start_time).format('DD')}</Text>
              <Text style={{ fontSize: 11, color: colors.grey, fontFamily: regular }}>{Moment(item.start_time).format('hh:mm A')}</Text>
            </View>
            <View style={{ width: '2%', borderRightWidth: 4, borderColor: colors.theme_bg }} />
            <View style={{ width: '78%', paddingLeft: 10, justifyContent: 'center' }} >
              <Text numberOfLines={1} style={{ fontSize: 12, color: colors.theme_fg, fontFamily: bold }}>Booking Id #{item.id}</Text>
              <View style={{ margin: 4 }} />
              <Text numberOfLines={1} style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{item.title}</Text>
              <View style={{ margin: 4 }} />
              <Text style={{ fontSize: 12, color: colors.theme_fg_two, fontFamily: bold }} >{item.status_name}</Text>
            </View>
          </View>
        </View>
      </DropShadow>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <Loader visible={loading} />
      <ScrollView style={{ padding: 10 }} showsVerticalScrollIndicator={false}>
        <View style={{ margin: 5 }} />
        <View style={styles.header}>
          <Text style={{ color: colors.theme_fg_two, fontFamily: bold, fontSize: 20 }}>My Bookings</Text>
        </View>
        <View style={{ margin: 5 }} />
        {booking_list.length == 0 ?
          <View style={{ marginTop: '50%' }}>
            <Text style={{ alignSelf: 'center', fontFamily: bold, color: colors.grey, fontSize: 14 }}>No Bookings received yet.</Text>
          </View>
          :
          <FlatList
            data={booking_list}
            inverted={true}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={{ paddingTop: "30%" }}

          />
        }
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
});

export default MyBookings;