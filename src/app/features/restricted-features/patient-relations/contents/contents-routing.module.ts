/* eslint-disable prettier/prettier */
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { ContentsListComponent } from "./contents-list/contents-list.component";
import { ViewContentComponent } from "./view-content/view-content.component";
import { ContentsComponent } from "./contents.component";

const routes: Routes = [
	{
		path: "",
		component: ContentsComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "contents"
			},
			{
				path: "contents",
				pathMatch: "full",
				component: ContentsListComponent
			},
			{
				path: "contents/add",
				component: ViewContentComponent
			},
			{
				path: "contents/edit/:id",
				component: ViewContentComponent
			}
		]
	},
	{
		path: "**",
		redirectTo: "contents"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ContentsRoutingModule {}
