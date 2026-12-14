import { getData } from './api.js';
import { renderPictures } from './pictures.js';
import { openBigPicture } from './big-picture.js';
import { initUploadForm } from './form.js';
import { initFilters } from './filters.js';

const filters = document.querySelector('.img-filters');

const showDataError = () => {
  const errorMessage = document.createElement('div');
  errorMessage.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
  document.body.append(errorMessage);
};

getData()
  .then((photos) => {
    renderPictures(photos, openBigPicture);
    filters.classList.remove('img-filters--inactive');
    initFilters(photos, openBigPicture);
  })
  .catch(() => {
    showDataError();
  });

initUploadForm();
