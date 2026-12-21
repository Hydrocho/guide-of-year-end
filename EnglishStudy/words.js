// 고1 독해 연습용 자체 구성 어휘와 예문
const words = `achieve|달성하다|You can achieve your goal with daily practice.
adapt|적응하다|Plants adapt to changes in temperature.
affect|영향을 미치다|Sleep can affect your memory.
approach|접근하다|We saw a boat approach the island.
assume|가정하다|Let's assume that everyone agrees.
avoid|피하다|Try to avoid busy roads at night.
benefit|이점|One benefit of walking is better sleep.
challenge|도전|Learning a new language is a challenge.
compare|비교하다|Compare the two maps carefully.
concentrate|집중하다|I concentrate better in a quiet room.
conduct|수행하다|We plan to conduct a survey.
consider|고려하다|Consider both sides of the issue.
contribute|기여하다|Small actions contribute to big changes.
create|창조하다|Artists create new worlds with color.
curious|호기심이 많은|I was curious about the night sky.
decrease|감소하다|Prices usually decrease after the holidays.
define|정의하다|How would you define success?
demand|수요|The demand for clean energy is growing.
depend|의존하다|Young animals depend on their parents.
describe|묘사하다|Can you describe the scene in detail?
develop|발전시키다|Reading helps us develop our imagination.
discover|발견하다|You may discover a hidden talent.
effort|노력|Your effort will pay off.
encourage|격려하다|Good friends encourage each other.
environment|환경|We can protect the environment by recycling.
evidence|증거|There is no evidence for that claim.
experience|경험|Travel can be a valuable experience.
explain|설명하다|Can you explain the rules again?
factor|요인|Time is an important factor in this decision.
focus|초점|The main focus of our project is health.
improve|향상시키다|Practice can improve your speaking skills.
include|포함하다|The lessons include short videos.
increase|증가하다|Temperatures increase during the day.
independent|독립적인|She became more independent in high school.
individual|개인|Each individual has different needs.
influence|영향력|Music has a powerful influence on mood.
instead|그 대신에|It was raining, so we stayed home instead.
knowledge|지식|Books give us knowledge about the world.
maintain|유지하다|Exercise helps maintain a healthy weight.
necessary|필요한|Water is necessary for life.
observe|관찰하다|We used a telescope to observe the moon.
obtain|얻다|Where can we obtain more information?
opportunity|기회|This is a great opportunity to learn.
participate|참여하다|Everyone can participate in the event.
perspective|관점|Try to see it from her perspective.
predict|예측하다|It is hard to predict the weather.
prevent|예방하다|Washing your hands can prevent disease.
provide|제공하다|Trees provide shade in summer.
purpose|목적|What is the purpose of this experiment?
realize|깨닫다|I began to realize my mistake.
recognize|알아보다|I could recognize his voice immediately.
reduce|줄이다|We should reduce plastic waste.
reflect|반영하다|Our choices reflect our values.
relationship|관계|Trust is important in any relationship.
require|필요로 하다|Some tasks require special tools.
resource|자원|Fresh water is a precious resource.
responsible|책임이 있는|Who is responsible for this project?
significant|중요한|The discovery was a significant event.
solution|해결책|We found a solution to the problem.
suggest|제안하다|I suggest taking a short break.
accept|받아들이다|She decided to accept the invitation.
access|접근 권한|Only members have access to this room.
accurate|정확한|We need accurate information about the weather.
advantage|장점|Speed is a major advantage in this sport.
advice|조언|My teacher gave me useful advice.
allow|허락하다|My parents allow me to stay up on Fridays.
analyze|분석하다|We will analyze the results tomorrow.
ancient|고대의|They studied the history of ancient Egypt.
appear|나타나다|Stars appear in the evening sky.
apply|지원하다|I plan to apply for a summer job.
appreciate|감사하게 여기다|I appreciate your help with this project.
arrange|배열하다|Please arrange the books by size.
attitude|태도|A positive attitude can help you learn.
aware|알고 있는|Are you aware of the new rule?
balance|균형|The young dancer kept her balance.
behavior|행동|Scientists recorded the behavior of the birds.
belong|속하다|These islands belong to the same country.
cause|원인|We found the cause of the problem.
communicate|의사소통하다|Whales communicate through sound.
community|지역 사회|Our community built a new park.
complex|복잡한|The human brain is a complex system.
confidence|자신감|Practice can give you confidence.
connect|연결하다|Two bridges connect the islands.
contain|담고 있다|These boxes contain old photos.
continue|계속하다|We will continue our journey tomorrow.
cost|비용|The cost of travel has gone up.
culture|문화|Food is part of our culture.
decision|결정|It was a difficult decision to make.
difference|차이|Can you tell the difference between these sounds?
direction|방향|The wind suddenly changed direction.
disease|질병|Clean water helps stop the spread of disease.
education|교육|Every child deserves a good education.
effective|효과적인|This is an effective way to study.
emotion|감정|Music can express strong emotion.
energy|에너지|Solar panels turn sunlight into energy.
especially|특히|I enjoy sports, especially tennis.
essential|필수적인|Light is essential for most plants.
estimate|추정하다|Can you estimate the height of that tree?
eventually|결국|The clouds eventually disappeared.
expect|기대하다|We expect good results this year.
express|표현하다|Art helps people express their feelings.
familiar|익숙한|Her voice sounds familiar to me.
feature|특징|The wide roof is a special feature of this house.
generation|세대|Each generation faces new challenges.
habit|습관|Reading before bed is a good habit.
imagine|상상하다|Imagine a world without electricity.
interest|관심|He showed an interest in science.
introduce|소개하다|Let me introduce my new friend.
involve|수반하다|Outdoor activities often involve some risk.
local|지역의|We bought fruit at a local market.
manage|관리하다|I use a calendar to manage my time.
method|방법|We tried a different method of solving the puzzle.
notice|알아차리다|Did you notice the change in her voice?
opinion|의견|Everyone has a right to share an opinion.
organize|정리하다|Please organize your notes before class.
possible|가능한|Is it possible to finish by noon?
prefer|더 좋아하다|I prefer walking to driving.
protect|보호하다|Trees protect the soil from heavy rain.
receive|받다|Each student will receive a certificate.
support|지지하다|My friends support my plan to study abroad.`.split('\n').map(row => {
  const [en, ko, example] = row.split('|');
  return {en, ko, example};
});
