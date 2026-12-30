import { Text , View } from "react-native"


const CompanyData = (props) => {
  return (
    <View>
      <Text style={{ fontSize: 20 }}>Company Name  : {props.name} </Text>
      <Text style={{ fontSize: 20 }}>Total emp  : 45 </Text>
      <Text style={{ fontSize: 20 }}>Product   : User </Text>
    </View>
  )
}

export default CompanyData;