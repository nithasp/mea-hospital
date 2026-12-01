import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";

import { FooterComponent } from "./footer.component";

@NgModule({
	declarations: [FooterComponent],
	exports: [FooterComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		// UI Components
		MatMenuModule,
		IconComponent,
		ButtonComponent
	]
})
export class FooterModule {}
