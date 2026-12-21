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
suggest|제안하다|I suggest taking a short break.`.split('\n').map(row => {
  const [en, ko, example] = row.split('|');
  return {en, ko, example};
});
