import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MeaChatBotComponent } from "./mea-chat-bot.component";
import { MeaChatBotTableComponent } from "./mea-chat-bot-table/mea-chat-bot-table.component";
import { MeaChatBotInfoComponent } from "./mea-chat-bot-info/mea-chat-bot-info.component";

const routes: Routes = [
	{
		path: "",
		component: MeaChatBotComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "table"
			},
			{
				path: "table",
				pathMatch: "full",
				component: MeaChatBotTableComponent
			},
		]
  },
  {
    path: "add",
    component: MeaChatBotInfoComponent
  },
  {
    path: "view/:faqId",
    data: {
      isViewMode: true
    },
    component: MeaChatBotInfoComponent
  },
  {
    path: "edit/:faqId",
    data: {
      isEditMode: true
    },
    component: MeaChatBotInfoComponent
  },
	{
		path: "**",
		redirectTo: "mea-chat-bot"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class MeaChatBotRoutingModule {}
