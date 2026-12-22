// Picks a greeting from the time on the user's computer.
//  5:00–11:59  Good morning
// 12:00–16:59  Good afternoon
// 17:00–20:59  Good evening
// 21:00–4:59   Good night
export function getGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return { text: 'Good morning', icon: '☀️' }
  if (hour >= 12 && hour < 17) return { text: 'Good afternoon', icon: '🌤️' }
  if (hour >= 17 && hour < 21) return { text: 'Good evening', icon: '🌇' }
  return { text: 'Good night', icon: '🌙' }
}
