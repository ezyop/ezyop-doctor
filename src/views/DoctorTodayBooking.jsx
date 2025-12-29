import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  Image,
  Keyboard,
} from 'react-native';
import axios from 'axios';
import { api_url, bold, doctor_today_bookings, Medium, regular } from '../config/Constants';
import Icon, { Icons } from '../components/Icons'
import moment from 'moment';
import { TouchableOpacity } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { colors } from 'react-native-elements';
import Loader from '../components/Loader';

const TodayBookings = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tokenSearch, setTokenSearch] = useState('');
  const [typingTimeout, setTypingTimeout] = useState(null);
  const navigation = useNavigation();
  const isFocused = useIsFocused();



  useEffect(() => {
    if (isFocused) {
      getTodayBooking();   // Reload every time screen is focused
    }
  }, [isFocused]);


  const getTodayBooking = async (token = '') => {
    console.log("token", api_url + doctor_today_bookings, {
      doctor_id: global.id,
      token_number: token,
    })
    setLoading(true);
    try {
      const response = await axios.post(api_url + doctor_today_bookings, {
        doctor_id: global.id,
        token_number: token,
      });
      setData(response.data.result || []);
    } catch (error) {
      console.log(error);
      alert('Sorry, something went wrong');
    }
    setLoading(false);
  };



  const booking_details = (data) => {
    console.log("dataaaaa",data)
    
    if (data.slug == 'waiting_for_confirmation') {
      navigation.navigate('BookingRequest', { data: data })
    } else {
      navigation.navigate('MyBookingDetails', { data: data })
    }
  }

  
  // Auto-search handler
  const handleSearchChange = (text) => {
    setTokenSearch(text);
    if (typingTimeout) clearTimeout(typingTimeout);
    setTypingTimeout(
      setTimeout(() => {
        getTodayBooking(text.trim());
      }, 500) // debounce
    );
  };

  const renderBookingItem = ({ item }) => (
    <TouchableOpacity onPress={() => booking_details(item)}    style={styles.card}>
      <View style={styles.row}>

        <View style={styles.info}>
          <View style={{flexDirection: 'row', alignItems: 'center',justifyContent:"space-between"}}>
            <Text style={styles.name}>{item.customer_name}</Text>
            <Text style={styles.token}>Token #{item.token_number}</Text>
            </View>
          <Text style={styles.datetime}> {moment(`${item.date} ${item.time}`, 'YYYY-MM-DD HH:mm:ss')
            .utcOffset('+05:30').format('DD MMM YYYY, hh:mm A')}</Text>
          <Text style={styles.status}>{item.status_name}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Search by Token Number"
          value={tokenSearch}
          onChangeText={handleSearchChange}
          keyboardType="numeric"
          style={styles.searchInput}
          placeholderTextColor="grey"
        />
        <Icon type={Icons.Ionicons} name="search" color="#666" size={20} style={styles.searchIcon} />
      </View>
      <Loader visible={loading} />

      {loading ? (
        <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBookingItem}
          ListEmptyComponent={<Text style={styles.noData}>No bookings found</Text>}
          contentContainerStyle={{ paddingVertical: 20 }}
        />
      )}
    </View>
  );
};

export default TodayBookings;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8fc',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingRight: 8,
    color:"#000",
    fontFamily: regular

  },
  searchIcon: {
    marginLeft: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    margin:2
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginRight: 12,
    backgroundColor: '#eee',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    color: '#222',
    fontFamily: bold
  },
  token: {
    fontSize: 16,
    color: '#007bff',
    marginVertical: 2,
    fontFamily: bold

  },
  datetime: {
    fontSize: 13,
    color: '#555',
    fontFamily: regular

  },
  status: {
    fontSize: 13,
    color: '#28a745',
    marginTop: 4,
    fontFamily: regular

  },
  noData: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#999',
  },
});
