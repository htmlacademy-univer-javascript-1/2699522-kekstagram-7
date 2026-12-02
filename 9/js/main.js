import { photoList } from './data.js';
import { renderPictures } from './pictures.js';
import { openBigPicture } from './big-picture.js';
import { initUploadForm } from './form.js';

renderPictures(photoList, openBigPicture);
initUploadForm();
