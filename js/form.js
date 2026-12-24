import { isEscapeKey } from './util.js';
import { sendData } from './api.js';

const MAX_HASHTAGS = 5;
const MAX_HASHTAG_LENGTH = 20;
const MAX_COMMENT_LENGTH = 140;
const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const uploadCancel = uploadForm.querySelector('.img-upload__cancel');
const hashtagField = uploadForm.querySelector('.text__hashtags');
const commentField = uploadForm.querySelector('.text__description');
const scaleSmaller = uploadForm.querySelector('.scale__control--smaller');
const scaleBigger = uploadForm.querySelector('.scale__control--bigger');
const scaleValue = uploadForm.querySelector('.scale__control--value');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const effectsList = uploadForm.querySelector('.effects__list');
const effectPreviews = effectsList.querySelectorAll('.effects__preview');
const effectLevel = uploadForm.querySelector('.img-upload__effect-level');
const effectLevelSlider = uploadForm.querySelector('.effect-level__slider');
const effectLevelValue = uploadForm.querySelector('.effect-level__value');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const successTemplate = document.querySelector('#success');
const errorTemplate = document.querySelector('#error');

let currentScale = SCALE_MAX;
let currentObjectUrl = null;

const effects = {
  none: {
    min: 0,
    max: 100,
    step: 1,
    filter: '',
  },
  chrome: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'grayscale',
  },
  sepia: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'sepia',
  },
  marvin: {
    min: 0,
    max: 100,
    step: 1,
    filter: 'invert',
    unit: '%',
  },
  phobos: {
    min: 0,
    max: 3,
    step: 0.1,
    filter: 'blur',
    unit: 'px',
  },
  heat: {
    min: 1,
    max: 3,
    step: 0.1,
    filter: 'brightness',
  },
};

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__item--invalid',
  successClass: 'img-upload__item--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'img-upload__error',
});

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const validateHashtagsCount = (value) =>
  getHashtags(value).length <= MAX_HASHTAGS;

const validateHashtagsFormat = (value) =>
  getHashtags(value).every((hashtag) =>
    new RegExp(`^#[a-zа-яё0-9]{1,${MAX_HASHTAG_LENGTH - 1}}$`, 'i').test(hashtag)
  );

const validateHashtagsUnique = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());
  return hashtags.length === new Set(hashtags).size;
};

pristine.addValidator(
  hashtagField,
  validateHashtagsCount,
  'Нельзя указать больше пяти хэштегов'
);

pristine.addValidator(
  hashtagField,
  validateHashtagsFormat,
  'Хэштег должен начинаться с # и содержать только буквы и цифры. Максимум 20 символов'
);

pristine.addValidator(
  hashtagField,
  validateHashtagsUnique,
  'Хэштеги не должны повторяться'
);

pristine.addValidator(
  commentField,
  (value) => value.length <= MAX_COMMENT_LENGTH,
  'Комментарий не должен превышать 140 символов'
);

const updateScale = () => {
  scaleValue.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / 100})`;
};

const onScaleSmallerClick = () => {
  currentScale = Math.max(SCALE_MIN, currentScale - SCALE_STEP);
  updateScale();
};

const onScaleBiggerClick = () => {
  currentScale = Math.min(SCALE_MAX, currentScale + SCALE_STEP);
  updateScale();
};

const updateEffect = (value) => {
  const selectedEffect = uploadForm.querySelector('.effects__radio:checked').value;
  const effect = effects[selectedEffect];
  if (selectedEffect === 'none') {
    previewImage.style.removeProperty('filter');
    effectLevel.classList.add('hidden');
    effectLevelValue.value = '';
    return;
  }

  effectLevel.classList.remove('hidden');

  const filterValue = effect.unit
    ? `${value}${effect.unit}`
    : value;
  previewImage.style.filter = `${effect.filter}(${filterValue})`;
  effectLevelValue.value = value;
};

const onSliderUpdate = () => {
  const value = Number(effectLevelSlider.noUiSlider.get());
  updateEffect(value);
};

noUiSlider.create(effectLevelSlider, {
  start: 100,
  range: {
    min: 0,
    max: 100,
  },
  step: 1,
  connect: 'lower',
});

effectLevelSlider.noUiSlider.on('update', onSliderUpdate);

const onEffectChange = (evt) => {
  const selectedEffect = effects[evt.target.value];
  if (evt.target.value === 'none') {
    effectLevelSlider.noUiSlider.set(effects.none.max);
    updateEffect(0);
    return;
  }

  effectLevelSlider.noUiSlider.updateOptions({
    range: {
      min: selectedEffect.min,
      max: selectedEffect.max,
    },
    step: selectedEffect.step,
  });
  effectLevelSlider.noUiSlider.set(selectedEffect.max);
};

const resetEffect = () => {
  uploadForm.querySelector('#effect-none').checked = true;
  effectLevelSlider.noUiSlider.set(effects.none.max);
  previewImage.style.removeProperty('filter');
  effectLevel.classList.add('hidden');
  effectLevelValue.value = '';
};

function onDocumentKeydown(evt) {
  if (
    isEscapeKey(evt) &&
    !uploadOverlay.classList.contains('hidden') &&
    !document.querySelector('.error')
  ) {
    closeUploadForm();
  }
}

function closeUploadForm() {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  uploadForm.reset();
  pristine.reset();
  currentScale = SCALE_MAX;
  updateScale();
  resetEffect();
  document.removeEventListener('keydown', onDocumentKeydown);
}

const openUploadForm = () => {
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
};

const onUploadInputChange = () => {
  const file = uploadInput.files[0];
  if (file) {
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
    }
    currentObjectUrl = URL.createObjectURL(file);
    previewImage.src = currentObjectUrl;
    effectPreviews.forEach((preview) => {
      preview.style.backgroundImage = `url("${currentObjectUrl}")`;
    });
    openUploadForm();
  }
};

const onUploadCancelClick = (evt) => {
  evt.preventDefault();
  closeUploadForm();
};

const onFieldKeydown = (evt) => {
  if (
    isEscapeKey(evt) &&
    (evt.target === hashtagField || evt.target === commentField)
  ) {
    evt.stopPropagation();
  }
};

function onMessageClick(evt) {
  const message = document.querySelector('.success, .error');
  if (
    evt.target.matches('.success__button, .error__button') ||
    evt.target === message
  ) {
    message.remove();
    document.removeEventListener('keydown', onMessageKeydown);
  }
}

function onMessageKeydown(evt) {
  if (isEscapeKey(evt)) {
    const message = document.querySelector('.success, .error');
    if (message) {
      message.remove();
      document.removeEventListener('keydown', onMessageKeydown);
    }
  }
}

const showSuccessMessage = () => {
  const successMessage = successTemplate.content.cloneNode(true);
  document.body.append(successMessage);
  const message = document.querySelector('.success');
  message.addEventListener('click', onMessageClick);
  document.addEventListener('keydown', onMessageKeydown);
};

const showErrorMessage = () => {
  const errorMessage = errorTemplate.content.cloneNode(true);
  uploadOverlay.append(errorMessage);
  const message = document.querySelector('.error');
  message.addEventListener('click', onMessageClick);
  document.addEventListener('keydown', onMessageKeydown);
};

const onUploadFormSubmit = async (evt) => {
  evt.preventDefault();
  if (!pristine.validate()) {
    return;
  }
  submitButton.disabled = true;
  try {
    await sendData(new FormData(uploadForm));
    closeUploadForm();
    showSuccessMessage();
  } catch (error) {
    showErrorMessage();
  } finally {
    submitButton.disabled = false;
  }
};

const initUploadForm = () => {
  scaleSmaller.addEventListener('click', onScaleSmallerClick);
  scaleBigger.addEventListener('click', onScaleBiggerClick);
  effectsList.addEventListener('change', onEffectChange);
  uploadInput.addEventListener('change', onUploadInputChange);
  uploadCancel.addEventListener('click', onUploadCancelClick);
  uploadForm.addEventListener('keydown', onFieldKeydown);
  uploadForm.addEventListener('submit', onUploadFormSubmit);
  updateScale();
  resetEffect();
};

export { initUploadForm };
