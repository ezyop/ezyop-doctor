import React, { useEffect, useState } from 'react';
import AgoraUIKit from 'agora-rn-uikit';
import axios from 'axios';
import { api_url, create_token, video_image, bold, doctor_consultation_status_change } from '../config/Constants';
import { Text, View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import Loader from '../components/Loader';
import Icon, { Icons } from '../components/Icons'
import * as colors from '../assets/css/Colors';

var Sound = require('react-native-sound');

Sound.setCategory('Playback');

var whoosh = new Sound('uber.mp3', Sound.MAIN_BUNDLE, (error) => {
  if (error) {
    console.log('failed to load the sound', error);
    return;
  }
  // loaded successfully
  console.log('duration in seconds: ' + whoosh.getDuration() + 'number of channels: ' + whoosh.getNumberOfChannels());

});

const Agora = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [video_call, setVideoCall] = useState(false);
  const [sound_status, setSoundStatus] = useState(true);
  const [loading, setLoading] = useState(false);
  const [call_config, setCallConfig] = useState(undefined);
  const [token_id, setTokenId] = useState("");
  const [booking_id, setBookingId] = useState(route.params.id);
  const [channel_name, setChannelName] = useState('consultation' + route.params.id);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      get_create_token();
    });
    if (sound_status == true) {
      whoosh.play();
    } else if (sound_status == false) {
      whoosh.stop();
    }

    whoosh.setNumberOfLoops(-1);
    const _unblur = navigation.addListener('blur', async () => {
      whoosh.stop();
    });
    return () => {
      unsubscribe;
      _unblur;
    };
  })

  const get_create_token = async () => {
    // console.log({ channel_name:'consultation'+booking_id })
    //setLoading(true);
    await axios({
      method: "post",
      url: api_url + create_token,
      data: { channel_name: channel_name }
    })
      .then(async (response) => {
        //	setLoading(false);
        make_configuration(response.data.result);
        //	console.log(response.data.result)
      })
      .catch(async (error) => {
        // await setLoading(false);
        alert('Sorry, something went wrong!')
      });
  }

  const make_configuration = (token) => {
    setCallConfig({
      appId: 'ec85552f57ae4cda8e31279d66b3e1e0',
      channel: channel_name,
      token: token
    })
  }

  const connectionData = {
    appId: 'ec85552f57ae4cda8e31279d66b3e1e0',
    channel: 'test106',
    token: token_id
  };

  const rtcCallbacks = {
    EndCall: () => navigate(),
  };

  const navigate = async () => {
    await update_status('completed');
    await setVideoCall(false)
    await navigation.goBack();
  }
  const update_status = async (slug) => {
    console.log(slug)
    console.log(api_url + doctor_consultation_status_change)
    console.log({ consultation_request_id: booking_id, slug: slug })
    setSoundStatus(false)
    await whoosh.stop();
    await axios({
      method: 'post',
      url: api_url + doctor_consultation_status_change,
      data: { consultation_request_id: booking_id, slug: slug }
    })
      .then(async response => {
        setSoundStatus(false)
        console.log('success_1')
        await whoosh.stop();
        if (slug == 'accepted') {
          await whoosh.stop();
          setSoundStatus(false)
          setVideoCall(true)
        } else if (slug == 'rejected') {
          await whoosh.stop();
          setVideoCall(false);
          setSoundStatus(false)
          navigation.goBack();
        }
        // alert(JSON.stringify(response));
      })
      .catch(error => {
        console.log(error)
        // alert('Sorry something went wrong')
      });
  }



  return video_call ? (
    <AgoraUIKit connectionData={call_config} rtcCallbacks={rtcCallbacks}
    />
  ) : (
    <View style={styles.container}>
      <Image source={video_image} style={styles.image} />
      <View style={styles.bContainer}>
        <TouchableOpacity onPress={update_status.bind(this, 'rejected')} style={{ width: '50%', alignItems: 'center', justifyContent: 'center' }}>
          <Icon type={Icons.Ionicons} name="call" style={{ fontSize: 30, fontFamily: bold, color: colors.theme_fg_three, backgroundColor: colors.red, padding: 15, borderRadius: 30 }} />
        </TouchableOpacity>
        <TouchableOpacity onPress={update_status.bind(this, 'accepted')} style={{ width: '50%', alignItems: 'center', justifyContent: 'center', }}>
          <Icon type={Icons.Ionicons} name="call" style={{ fontSize: 30, fontFamily: bold, color: colors.theme_fg_three, backgroundColor: colors.green, padding: 15, borderRadius: 30 }} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  image: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  bContainer: {
    flexDirection: 'row',
    bottom: 30,
    width: '100%', padding: 10
  },
});

export default Agora;