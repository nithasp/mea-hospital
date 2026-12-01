import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { AnnouncementViewComponent } from "@shared/components/feature/announcement-block/announcement-view/announcement-view.component";
import { AppUserHttpService } from "@shared/services/local-services/http/app-user-http.service";
import { GeneralAdminHttpService } from "@shared/services/local-services/http/general-admin-http.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { HeaderComponent } from "./header.component";

@NgModule({
	declarations: [HeaderComponent],
	providers: [AppUserWrapperService, AppUserHttpService, GeneralAdminWrapperService, GeneralAdminHttpService],
	exports: [HeaderComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		TextBadgeComponent,
		PopoverModule,
		AnnouncementViewComponent
	]
})
export class HeaderModule {}
