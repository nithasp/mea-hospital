import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { PageLayoutBaseComponent } from "./page-layout-base/page-layout-base.component";

@NgModule({
	declarations: [PageLayoutBaseComponent],
	exports: [PageLayoutBaseComponent],
	imports: [CommonModule]
})
export class PageLayoutsModule {}
