import { createApplication } from "@angular/platform-browser";
import { createCustomElement } from "@angular/elements";
import { GameShellComponent } from "./app/game-shell/game-shell.component";

(async () => {
  const app = await createApplication({
    providers: [],
  });
  const SeozanShellElement = createCustomElement(GameShellComponent, {
    injector: app.injector,
  });
  customElements.define("seozan-game-shell", SeozanShellElement);
})();
