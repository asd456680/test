import { BackToModule } from './back-to.module';

describe('BackToModule', () => {
  let backToModule: BackToModule;

  beforeEach(() => {
    backToModule = new BackToModule();
  });

  it('should create an instance', () => {
    expect(backToModule).toBeTruthy();
  });
});
