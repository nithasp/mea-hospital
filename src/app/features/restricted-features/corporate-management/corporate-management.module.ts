import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { CorporateManagementRoutingModule } from "./corporate-management-routing.module";
import { CorpManagementWrapperService } from "@shared/services/local-services/wrapper/corp-management-wrapper.service";
import { CorpManagementHttpService } from "@shared/services/local-services/http/corp-management-http.service";

@NgModule({
	declarations: [],
	imports: [CommonModule, CorporateManagementRoutingModule],
	providers: [CorpManagementWrapperService, CorpManagementHttpService]
})
export class CorporateManagementModule {}
