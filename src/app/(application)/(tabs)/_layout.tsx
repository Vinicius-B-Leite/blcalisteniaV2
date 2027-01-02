import { Tabs } from "expo-router"
import { TabBar, TAB_BAR_RESERVED_HEIGHT } from "@/components/molecules"

const TabLayout = () => {
	return (
		<Tabs
			tabBar={(props) => <TabBar {...props} />}
			screenOptions={{
				headerShown: false,
				tabBarStyle: { height: TAB_BAR_RESERVED_HEIGHT },
			}}>
			<Tabs.Screen name="home" />
			<Tabs.Screen name="workout" />
			<Tabs.Screen name="history" />
			<Tabs.Screen name="profile" />
		</Tabs>
	)
}

export default TabLayout
