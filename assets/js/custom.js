const SKILL_STATUSES = ['Planuojama', 'Mokomasi', 'Atlikta'];
const DONE_STATUS = 'Atlikta';
const STORAGE_KEY = 'competenceSkillStatuses';

const LEVELS = [
  { level: 1, min: 0, max: 50, rank: 'Pradedantysis' },
  { level: 2, min: 50, max: 150, rank: 'Praktikantas' },
  { level: 3, min: 150, max: 300, rank: 'Specialistas' },
  { level: 4, min: 300, max: Infinity, rank: 'Profesionalas' }
];

const DEFAULT_SKILLS = [
  { id: 'selenium', name: 'Selenium automatizavimas', status: 'Planuojama', xp: 60, icon: 'bi-robot' },
  { id: 'sql', name: 'SQL užklausos', status: 'Planuojama', xp: 40, icon: 'bi-database' },
  { id: 'javascript', name: 'JavaScript pagrindai', status: 'Mokomasi', xp: 40, icon: 'bi-braces' },
  { id: 'powerbi', name: 'Power BI', status: 'Mokomasi', xp: 50, icon: 'bi-bar-chart-line' },
  { id: 'api', name: 'API testavimas', status: 'Mokomasi', xp: 30, icon: 'bi-plug' },
  { id: 'callminer', name: 'CallMiner sintaksės', status: 'Atlikta', xp: 80, icon: 'bi-chat-dots' },
  { id: 'excel', name: 'Microsoft Excel', status: 'Atlikta', xp: 70, icon: 'bi-file-earmark-excel' },
  { id: 'htmlcss', name: 'HTML ir CSS', status: 'Atlikta', xp: 50, icon: 'bi-code-slash' }
];

document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
  initCompetenceModule();
});

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const clearBtn = document.getElementById('clearBtn');
  const results = document.getElementById('formResults');

  const fields = {
    vardas: document.getElementById('firstName'),
    pavarde: document.getElementById('lastName'),
    elPastas: document.getElementById('email'),
    telefonas: document.getElementById('phone'),
    adresas: document.getElementById('address'),
    klausimas1: document.getElementById('rating1'),
    klausimas2: document.getElementById('rating2'),
    klausimas3: document.getElementById('rating3')
  };

  const labels = {
    vardas: 'Vardas',
    pavarde: 'Pavardė',
    elPastas: 'El. paštas',
    telefonas: 'Tel. numeris',
    adresas: 'Adresas',
    klausimas1: 'Svetainės dizainas',
    klausimas2: 'Informacijos aiškumas',
    klausimas3: 'Rekomendacija'
  };

  const ratingKeys = ['klausimas1', 'klausimas2', 'klausimas3'];

  const namePattern = /^\p{L}+$/u;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phonePattern = /^\+370 6\d{2} \d{5}$/;

  const validateName = (value, emptyMsg) => {
    if (!value) return emptyMsg;
    if (!namePattern.test(value)) return 'Galima naudoti tik raides.';
    return '';
  };

  const validateRating = (value, input) => {
    if (input.validity.badInput) return 'Įveskite skaičių nuo 1 iki 10.';
    if (value === '') return 'Įveskite įvertinimą.';
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1 || number > 10) return 'Įvertinimas turi būti sveikasis skaičius nuo 1 iki 10.';
    return '';
  };

  const validators = {
    vardas: value => validateName(value, 'Įveskite vardą.'),
    pavarde: value => validateName(value, 'Įveskite pavardę.'),
    elPastas: value => {
      if (!value) return 'Įveskite el. pašto adresą.';
      if (!emailPattern.test(value)) return 'Neteisingas el. pašto formatas (pvz., vardenis@mail.lt).';
      return '';
    },
    telefonas: value => {
      if (!value) return 'Įveskite telefono numerį.';
      if (!phonePattern.test(value)) return 'Numeris turi atitikti formatą +370 6xx xxxxx.';
      return '';
    },
    adresas: value => (value ? '' : 'Įveskite adresą.'),
    klausimas1: validateRating,
    klausimas2: validateRating,
    klausimas3: validateRating
  };

  const getError = key => {
    const input = fields[key];
    const validate = validators[key];
    return validate(input.value.trim(), input);
  };

  const showError = (key, message) => {
    const input = fields[key];
    const errorEl = input.parentElement.querySelector('.error-text');
    input.classList.toggle('field-invalid', message !== '');
    input.classList.toggle('field-valid', message === '');
    errorEl.textContent = message;
  };

  const isFormValid = () => Object.keys(fields).every(key => getError(key) === '');

  const updateSubmitState = () => {
    submitBtn.disabled = !isFormValid();
  };

  const formatPhone = value => {
    let digits;
    if (value.startsWith('+370')) {
      digits = value.slice(4).replace(/\D/g, '');
    } else {
      digits = value.replace(/\D/g, '');
      if (digits.startsWith('370')) digits = digits.slice(3);
    }
    digits = digits.slice(0, 8);
    if (!digits) return '';
    if (digits.length <= 3) return `+370 ${digits}`;
    return `+370 ${digits.slice(0, 3)} ${digits.slice(3)}`;
  };

  fields.telefonas.addEventListener('keydown', e => {
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End', 'Enter'];
    if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) return;
    if (!/^\d$/.test(e.key)) e.preventDefault();
  });

  Object.entries(fields).forEach(([key, input]) => {
    input.addEventListener('input', () => {
      if (key === 'telefonas') input.value = formatPhone(input.value);
      showError(key, getError(key));
      updateSubmitState();
    });

    input.addEventListener('blur', () => {
      showError(key, getError(key));
    });
  });

  const renderResults = data => {
    results.innerHTML = '';

    const title = document.createElement('h4');
    title.textContent = 'Pateikti duomenys';
    results.appendChild(title);

    Object.entries(data).forEach(([key, value]) => {
      const row = document.createElement('p');
      const label = document.createElement('strong');
      label.textContent = `${labels[key]}: `;
      row.append(label, String(value));
      results.appendChild(row);
    });

    const average = ratingKeys.reduce((sum, key) => sum + data[key], 0) / ratingKeys.length;
    const averageEl = document.createElement('p');
    averageEl.className = 'results-average';
    averageEl.textContent = `${data.vardas} ${data.pavarde}: ${average.toFixed(2)}`;
    results.appendChild(averageEl);

    results.hidden = false;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();

    if (!isFormValid()) {
      Object.keys(fields).forEach(key => showError(key, getError(key)));
      updateSubmitState();
      return;
    }

    const data = {};
    Object.entries(fields).forEach(([key, input]) => {
      data[key] = ratingKeys.includes(key) ? Number(input.value) : input.value.trim();
    });

    console.log(data);
    renderResults(data);
  });

  clearBtn.addEventListener('click', () => {
    form.reset();
    Object.values(fields).forEach(input => {
      input.classList.remove('field-invalid', 'field-valid');
      input.parentElement.querySelector('.error-text').textContent = '';
    });
    results.innerHTML = '';
    results.hidden = true;
    submitBtn.disabled = true;
  });

  updateSubmitState();
}

function loadSkills() {
  const skills = DEFAULT_SKILLS.map(skill => ({ ...skill }));
  let saved = null;

  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    saved = null;
  }

  if (!saved || typeof saved !== 'object') return skills;

  skills.forEach(skill => {
    if (SKILL_STATUSES.includes(saved[skill.id])) skill.status = saved[skill.id];
  });

  return skills;
}

function saveSkills(skills) {
  const statuses = {};
  skills.forEach(skill => {
    statuses[skill.id] = skill.status;
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
  } catch (error) {
    console.warn('Nepavyko išsaugoti įgūdžių būsenų.', error);
  }
}

function createSkillCard(skill) {
  const card = document.createElement('article');
  card.className = 'skill-card';
  card.dataset.id = skill.id;

  const icon = document.createElement('span');
  icon.className = 'skill-icon';
  const iconEl = document.createElement('i');
  iconEl.className = `bi ${skill.icon}`;
  icon.appendChild(iconEl);

  const info = document.createElement('div');
  info.className = 'skill-info';

  const title = document.createElement('h5');
  title.textContent = skill.name;

  const meta = document.createElement('div');
  meta.className = 'skill-meta';

  const select = document.createElement('select');
  select.className = 'skill-status-select';
  select.dataset.id = skill.id;
  select.setAttribute('aria-label', `${skill.name} būsena`);

  SKILL_STATUSES.forEach(status => {
    const option = document.createElement('option');
    option.value = status;
    option.textContent = status;
    option.selected = status === skill.status;
    select.appendChild(option);
  });

  const xp = document.createElement('span');
  xp.className = 'skill-xp';
  xp.textContent = `XP: ${skill.xp}`;

  meta.append(select, xp);
  info.append(title, meta);
  card.append(icon, info);

  return card;
}

function renderSkills(skills, board) {
  board.querySelectorAll('.kanban-cards').forEach(column => {
    column.innerHTML = '';
  });

  skills.forEach(skill => {
    const column = board.querySelector(`.kanban-cards[data-status="${skill.status}"]`);
    if (column) column.appendChild(createSkillCard(skill));
  });
}

function calculateTotalXp(skills) {
  return skills
    .filter(skill => skill.status === DONE_STATUS)
    .reduce((sum, skill) => sum + skill.xp, 0);
}

function getLevelInfo(totalXp) {
  return LEVELS.find(level => totalXp >= level.min && totalXp < level.max) || LEVELS[LEVELS.length - 1];
}

function calculateProgress(totalXp, levelInfo) {
  if (levelInfo.max === Infinity) return 100;
  return Math.round(((totalXp - levelInfo.min) / (levelInfo.max - levelInfo.min)) * 100);
}

function updateSummary(totalXp, levelInfo) {
  document.getElementById('totalXp').textContent = `${totalXp} XP`;
  document.getElementById('currentLevel').textContent = levelInfo.level;
  document.getElementById('currentRank').textContent = levelInfo.rank;
}

function updateProgressBar(totalXp, levelInfo) {
  const percent = calculateProgress(totalXp, levelInfo);
  const isMaxLevel = levelInfo.max === Infinity;

  document.getElementById('xpBar').setAttribute('aria-valuenow', percent);
  document.getElementById('xpBarFill').style.width = `${percent}%`;
  document.getElementById('xpBarText').textContent = `${percent}%`;
  document.getElementById('xpProgressTitle').textContent = isMaxLevel ? 'Pasiektas maksimalus lygis' : 'Progresas iki kito lygio';
  document.getElementById('xpRange').textContent = isMaxLevel ? `${totalXp} XP` : `${totalXp} / ${levelInfo.max} XP`;
}

function updateStats(skills) {
  const total = skills.length;
  const done = skills.filter(skill => skill.status === DONE_STATUS).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statDone').textContent = done;
  document.getElementById('statPercent').textContent = `${percent}%`;
}

function updateModule(skills, board) {
  const totalXp = calculateTotalXp(skills);
  const levelInfo = getLevelInfo(totalXp);

  renderSkills(skills, board);
  updateSummary(totalXp, levelInfo);
  updateProgressBar(totalXp, levelInfo);
  updateStats(skills);
}

function changeSkillStatus(skills, skillId, newStatus) {
  const skill = skills.find(item => item.id === skillId);
  if (!skill || !SKILL_STATUSES.includes(newStatus)) return false;
  skill.status = newStatus;
  return true;
}

function initCompetenceModule() {
  const board = document.getElementById('skillsBoard');
  if (!board) return;

  const skills = loadSkills();

  board.addEventListener('change', e => {
    if (!e.target.matches('.skill-status-select')) return;
    if (!changeSkillStatus(skills, e.target.dataset.id, e.target.value)) return;
    saveSkills(skills);
    updateModule(skills, board);
  });

  updateModule(skills, board);
}