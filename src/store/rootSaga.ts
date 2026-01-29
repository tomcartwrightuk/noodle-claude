import { all, fork } from 'redux-saga/effects';
import { appSaga } from '../features/app/appSaga';
import { notesSaga } from '../features/notes/notesSaga';
import { foldersSaga } from '../features/folders/foldersSaga';
import { editorSaga } from '../features/editor/editorSaga';
import { searchSaga } from '../features/search/searchSaga';

export function* rootSaga() {
  yield all([
    fork(appSaga),
    fork(notesSaga),
    fork(foldersSaga),
    fork(editorSaga),
    fork(searchSaga),
  ]);
}
