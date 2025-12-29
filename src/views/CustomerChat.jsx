import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Image } from 'react-native';
import { GiftedChat, Actions } from 'react-native-gifted-chat';
import database from '@react-native-firebase/database';
import axios from 'axios';
// import { NotificationSounds } from 'react-native-notification-sounds';
import { launchImageLibrary } from 'react-native-image-picker';
import ImgToBase64 from 'react-native-image-base64';
import RNFetchBlob from 'rn-fetch-blob';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useRoute } from '@react-navigation/native';
import { api_url, image_upload, img_url } from '../config/Constants';
import { connect } from 'react-redux';

const CustomerChat = (props) => {
  const route=useRoute()
  const [messages, setMessages] = useState([]);
  const [id, setId] = useState(route.params.id);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  useEffect(() => {
    refOn(message => {
      setMessages(previousMessages => GiftedChat.append(previousMessages, message));
    });
    return () => refOff();
  }, []);

  const refOn = (callback) => {
    database().ref(`/chat/${id}`)
      .limitToLast(20)
      .on('child_added', snapshot => callback(parse(snapshot)));
  };
  const renderMessageImage = (props) => {
    return (
      <TouchableOpacity onPress={() => setSelectedImage(props.currentMessage.image)}>
        <Image
          source={{ uri: props.currentMessage.image }}
          style={{ width: 200, height: 200, borderRadius: 10 }}
          resizeMode="cover"
        />
      </TouchableOpacity>
    );
  };
  const refOff = () => {
    database().ref(`/chat/${id}`).off();
  };

  const parse = (snapshot) => {
    if (messages.length > 0) {
      // notification_sound();
    }
    const { text, user, image } = snapshot.val();
    const { key } = snapshot;
    const timestamp = new Date().getTime(); // Ensure uniqueness
  
    return { _id: `${key}-${timestamp}`, text, user, image };
  };
  const onSend = (messages = []) => {
    messages.forEach(({ text, user }) => {
      const message = { text, user };
  
      console.log("Sending Message:", message); // Debugging
  
      database().ref(`/chat/${id}`).push(message);
      chat_pusher(message.text);
    });
  };
  

  const notification_sound = () => {
    NotificationSounds.getNotifications('notification').then(soundsList => {
      console.warn('SOUNDS', JSON.stringify(soundsList));
      playSampleSound(soundsList[1]);
    });
  };

  const chat_pusher = async (message) => {
    console.log("image",props.profile_picture)

    await axios.post(api_url + chat_pusher, {
      type: 1,
      consultation_id: id,
      message: message,
    });
  };

  const select_photo = async () => {
    const options = {
      mediaType: 'photo',
      quality: 1,
    };
  
    launchImageLibrary(options, async (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorMessage) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        const source = response.assets[0].uri;
        setIsLoading(true);
        ImgToBase64.getBase64String(source)
          .then((base64String) => profileimageupdate(base64String))
          .catch(err => console.log('Base64 conversion error:', err));
      }
    });
  };

 /*  const profileimageupdate = async (data_img) => {
    setIsLoading(true);
    try {
      const resp = await RNFetchBlob.fetch('POST', api_url + image_upload, {
        'Content-Type': 'multipart/form-data',
      }, [{ name: 'image', filename: 'image.png', data: data_img }]);
      setIsLoading(false);
      const data = JSON.parse(resp.data);
      const message = {
        user: {
          _id: id + '-Dr',
          name: global.doctor_name,
          avatar: img_url + props.profile_picture,
        },
        image: img_url + data.result,
      };
      database().ref(`/chat/${id}`).push(message);
    } catch (err) {
      setIsLoading(false);
      console.log(err);
      alert('Error while uploading, try again later.');
    }
  }; */

  const profileimageupdate = async (data_img) => {
    setIsLoading(true);
    try {
      const resp = await RNFetchBlob.fetch('POST', api_url + image_upload, {
        'Content-Type': 'multipart/form-data',
      }, [{ name: 'image', filename: 'image.png', data: data_img }]);
  
      setIsLoading(false);
      const data = JSON.parse(resp.data);
      const imageUrl = `${img_url}/${data.result}`; // Ensure correct image URL
  
      console.log("Uploaded Image URL:", imageUrl);
  
      // 🔹 Assign avatar correctly
      const message = {
        _id: new Date().getTime().toString(),
        user: {
          _id: global.id + '-Dr',
          name: global.doctor_name,
          avatar: img_url + props.profile_picture
          // avatar: props.profile_picture ? `${img_url}/${props.profile_picture}` : 'https://via.placeholder.com/150',
        },
        image: imageUrl,
        createdAt: new Date(),
      };
  
      database().ref(`/chat/${id}`).push(message);
    } catch (err) {
      setIsLoading(false);
      console.log("Upload Error:", err);
      alert('Error while uploading, try again later.');
    }
  };
  


  const renderActions = (props) => (
    
    <Actions
      {...props}
      containerStyle={styles.chat_style1}
      icon={() => (
        <FontAwesome name='paperclip' size={25} color='#044078' style={styles.chat_style2} />
      )}
      options={{
        'Choose From Library': () => select_photo(),
        Cancel: () => console.log('Cancel'),
      }}
      optionTintColor="#222B45"
    />
  );

  return (
    <View style={styles.container}>
      <GiftedChat
      messages={messages}
      onSend={(messages) => onSend(messages)}
      user={{
        _id: global.id + '-Dr',
        name: global.doctor_name,
        // avatar: img_url + props.profile_picture
        avatar: props.profile_picture ? `${img_url}/${props.profile_picture}` : 'https://via.placeholder.com/150',
      }}
      renderActions={renderActions}
      showUserAvatar
      renderMessageImage={renderMessageImage} 
      textInputProps={{ placeholder: 'Type a message...', placeholderTextColor: 'grey', color: 'black' }}
    />

      <Modal visible={!!selectedImage} transparent={true} onRequestClose={() => setSelectedImage(null)}>
  <TouchableOpacity style={styles.modalBackground} onPress={() => setSelectedImage(null)}>
    <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />
  </TouchableOpacity>
</Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  chat_style1: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: 4, marginRight: 4, marginBottom: 0},
  chat_style2: { margin: 5 },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '90%',
    height: '90%',
  },
});
function mapStateToProps(state) {
  return {
    profile_picture: state.current_location.profile_picture,

  };
}


export default connect(mapStateToProps)(CustomerChat);

