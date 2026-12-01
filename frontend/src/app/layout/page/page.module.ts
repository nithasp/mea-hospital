import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { PageComponent } from "./page.component";

@NgModule({
	declarations: [PageComponent],
	exports: [PageComponent],
	imports: [CommonModule]
})
export class PageModule {}
