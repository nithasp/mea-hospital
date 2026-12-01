import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { ThemePalette } from "@angular/material/core";
import { MatDialog } from "@angular/material/dialog";
import { Params, QueryParamsHandling } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BulkImportModalComponent } from "@shared/components/wrapper/bulk-import/bulk-import-modal/bulk-import-modal.component";
import { MODAL_WIDTH_XS } from "@shared/constants/utility";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { BulkImportService } from "@shared/services/local-services/wrapper/bulk-import.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { IconSize } from "@ui/icon/icon.type";

@Component({
	selector: "app-bulk-import",
	standalone: true,
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent],
	templateUrl: "./bulk-import.component.html",
	styleUrls: ["./bulk-import.component.scss"],
	providers: [BulkImportService, { provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class BulkImportComponent extends BaseComponent {
	@Input() type: SocketDomainEnum;
	@Input() queryParams: Params = {};
	@Input() queryParamsHandling: QueryParamsHandling = "merge";
	@Input() headerText: string;
	@Input() url: string = "";
	@Input() isDisabled = false;
	@Input() buttonText = "";
	@Input() iconSize: IconSize | string = "md";
	@Input() color: ThemePalette = "primary";

	@Output() dataUpdated = new EventEmitter<void>();

	constructor(private dialog: MatDialog) {
		super();
	}

	openBulkUploadModal() {
		this.dialog
			.open(BulkImportModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_XS,
				data: {
					type: this.type,
					queryParams: this.queryParams,
					queryParamsHandling: this.queryParamsHandling,
					headerText: this.headerText,
					url: this.url
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.dataUpdated.emit();
					}
				}
			});
	}
}
