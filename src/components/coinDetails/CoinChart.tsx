import { useCoinChart } from '@/hooks/useCoinChart'
import { View, Text } from 'react-native'

const CoinChart = ({id} : {id: string}) => {

  const { chart, isLoading, isError, refetch } = useCoinChart(id, 30)

  console.log('chart', chart)

  return (
    <View>
      <Text>CoinChart</Text>
    </View>
  )
}

export default CoinChart