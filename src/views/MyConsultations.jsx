import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { bold, regular, consultation_list, api_url, img_url } from '../config/Constants';
import * as colors from '../assets/css/Colors';
import Loader from '../components/Loader';
import DropShadow from "react-native-drop-shadow";
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import Moment from 'moment';
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';
import NetInfo from "@react-native-community/netinfo";


const MyOnlineConsultations = () => {
	const navigation = useNavigation();
	const [loading, setLoading] = useState(false);
	const [consult_list, setConsultList] = useState([]);

	useEffect(() => {
		const unsubscribe = navigation.addListener('focus', async () => {
			get_consultation_list();
		});
		return unsubscribe;
	}, []);

	const get_consultation_list = async () => {
		setLoading(true);
		await axios({
			method: "post",
			url: api_url + consultation_list,
			data: { doctor_id: global.id }
		})
			.then(async (response) => {
				setLoading(false);
				setConsultList(response.data.result);
			})
			.catch(async (error) => {
				setLoading(false);
				alert('Sorry, something went wrong!')
			});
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

	const move_prescription = (data) => {
		if (data.slug == 'completed') {
			navigation.navigate("ViewPrescription", { data: data });
		}
	}
	const chat = (id) => {
		navigation.navigate('CustomerChat', { id: id })
	}

	const renderItem = ({ item }) => (
		<DropShadow
			style={{
				margin: 10,
				shadowColor: "#000",
				borderRadius: 10,
				shadowOffset: {
					width: 5,
					height: 5,
				},
				shadowOpacity: 0.2,
				shadowRadius: 2,
			}}
		>

			<View style={{ padding: 10, flexDirection: 'row', width: '100%', borderRadius: 10, backgroundColor: colors.theme_fg_three }}>
				<TouchableOpacity onPress={move_prescription.bind(this, item)} style={{ width: '20%', justifyContent: 'center', alignItems: 'center' }}>
					<Image style={{ height: 50, width: 50, borderRadius: 10 }} source={{ uri: img_url + item.profile_picture }} />
				</TouchableOpacity>
				<TouchableOpacity onPress={move_prescription.bind(this, item)} style={{ width: '35%' }}>
					<Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold }}>{item.customer_name} #{item.id}</Text>
					<View style={{ margin: 3 }} />
					{item.status == 4 ?
						<Text style={{ fontSize: 12, color: colors.success, fontFamily: bold }}>{item.status_name}</Text>
						:
						<Text style={{ fontSize: 12, color: colors.error, fontFamily: bold }}>{item.status_name}</Text>
					}
				</TouchableOpacity>
				<TouchableOpacity style={{ width: '25%', justifyContent: 'flex-end', alignItems: 'flex-end' }}>
					{item.status == 4 && item.chat_status == 1 && item.status != 3 &&
						<TouchableOpacity onPress={chat.bind(this, item.id)} style={{ borderWidth: 1, borderRadius: 5, backgroundColor: colors.theme_bg, alignItems: 'center', justifyContent: 'center' }}>
							<Text style={{ fontSize: 11, color: colors.theme_fg_three, fontFamily: bold, padding: 5, }}>Chat</Text>
						</TouchableOpacity>
					}
				</TouchableOpacity>
				<TouchableOpacity onPress={move_prescription.bind(this, item)} style={{ width: '20%', justifyContent: 'center', alignItems: 'flex-end' }}>
					<View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
						<Text style={{ fontSize: 13, color: colors.grey, fontFamily: bold }}>{Moment(item.start_time).format('DD-MM-YY')}</Text>
					</View>
					<View style={{ margin: 3 }} />
					<Text style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{global.currency}{item.total}</Text>
				</TouchableOpacity>
			</View>
		</DropShadow>
	);

	return (
		<SafeAreaView style={styles.container}>
			<StatusBar />
			<Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      > 
			<View style={{ margin: 5 }} />
			<View style={styles.header}>
				<Text style={{ color: colors.theme_fg_two, fontFamily: bold, fontSize: 20 }}>My Consultations</Text>
			</View>
			<View style={{ margin: 5 }} />
			<Loader visible={loading} />
			{consult_list.length > 0 ?
				<FlatList
					data={consult_list}
					renderItem={renderItem}
					keyExtractor={item => item.id}
					contentContainerStyle={{ paddingBottom: "30%" }} 

				/>
				:
				<View style={{ marginTop: '50%', alignItems: 'center', justifyContent: 'center' }}>
					<Text style={{ fontFamily: regular, color: colors.theme_fg_two, fontSize: 14 }}>No Bookings received yet.</Text>
				</View>
			}
			</Animatable.View>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: 'flex-start',
		padding: 10 
	}
});

export default MyOnlineConsultations;