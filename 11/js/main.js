import { getData } from './api.js';
import { renderPictures } from './pictures.js';
import { openBigPicture } from './big-picture.js';
import { initUploadForm } from './form.js';

const showDataError = () => {
  const errorMessage = document.createElement('div');
  errorMessage.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
  document.body.append(errorMessage);
};

getData()
  .then((photos) => {
    renderPictures(photos, openBigPicture);
  })
  .catch(() => {
    showDataError();
  });

initUploadForm();
