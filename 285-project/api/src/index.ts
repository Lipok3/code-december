import { ApplicationModule } from "./modules/application.module";

const application = new ApplicationModule().init().start();

export default {
    fetch: application.fetch,
    port: 8082,
};

// npm i -g bun
// bun i
// bun dev
// https://gitverse.ru/n.sitnik/code-december