const main = document.querySelector('#main');
const detail = document.querySelector('#demo-detail');
const detailTitle = document.querySelector('#demo-title');
const detailBody = document.querySelector('#demo-body');

function showDetail(title, content) {
  detailTitle.textContent = title;
  detailBody.replaceChildren(content);
  detail.showModal();
}

main.innerHTML = office3dPage();
main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !main.contains(button)) return;
  office3dClick(button);
  if (button.dataset.skill) {
    const skill = skillById.get(button.dataset.skill);
    const owner = document.createElement('p');
    owner.textContent = skill.agent.name + ' · ' + hqRoomNames[skill.agent.group.id];
    showDetail('Skill ' + skill.id + ' · ' + skill.name, owner);
  }
  if (button.dataset.group) {
    const group = groups.find(item => item.id === button.dataset.group);
    const roster = document.createElement('ul');
    for (const agent of group.agents) {
      const item = document.createElement('li');
      item.textContent = agent.name + ' · ' + agent.skills.length + ' Skill';
      roster.append(item);
    }
    showDetail(hqRoomNames[group.id], roster);
  }
});
office3dStart();
