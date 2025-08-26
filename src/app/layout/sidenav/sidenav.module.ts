import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatRippleModule } from "@angular/material/core";
import { MatIconModule } from "@angular/material/icon";
import { MatListModule } from "@angular/material/list";
import { MatMenuModule } from "@angular/material/menu";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { TranslocoModule } from "@jsverse/transloco";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ExpandMenuDirective } from "@shared/directives/expand-menu.directive";
import { StopPropagationDirective } from "@shared/directives/stop-propagation.directive";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";

import { SidenavComponent } from "./sidenav.component";

@NgModule({
	declarations: [SidenavComponent],
	exports: [SidenavComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		RouterLinkActive,
		MatIconModule,
		RouterLink,
		MatListModule,
		LoaderComponent,
		ExpandMenuDirective,
		StopPropagationDirective,
		IconComponent,
		NameTranslationPipe,
		IsEmptyPipe,
		MatRippleModule,
		PersonComponent,
		ButtonComponent,
		MatMenuModule
	]
})
export class SidenavModule {}
