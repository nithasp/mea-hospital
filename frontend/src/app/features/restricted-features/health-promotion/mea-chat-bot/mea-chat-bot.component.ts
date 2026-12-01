import { Component } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { MeaChatBotTableComponent } from "./mea-chat-bot-table/mea-chat-bot-table.component";

@Component({
  selector: 'app-mea-chat-bot',
  templateUrl: './mea-chat-bot.component.html',
  styleUrls: ['./mea-chat-bot.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class MeaChatBotComponent {
  componentRef: MeaChatBotTableComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}