import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { IconSize } from "@ui/icon/icon.type";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

@Component({
	selector: "app-block-empty",
	standalone: true,
	imports: [
		CommonModule,
		ButtonComponent,
		TextInfoComponent,
		CardComponent,
		IconComponent,
		TextTitleComponent,
		TranslocoModule
	],
	templateUrl: "./block-empty.component.html",
	styleUrls: ["./block-empty.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class BlockEmptyComponent extends BaseUiComponent {
	@Input() title: string;
	@Input() customTitle: string;
	@Input() description: string;
	@Input() isShowDescription: boolean = true;
	@Input() icon: string;
	@Input() status: Status = "alert";
	@Input() iconSize: IconSize;
	@Input() isDefault: boolean = true;
	@Input() iconStyle: "flat" | "ripple" = "ripple";
	@Input() heightClass: string | null = "min-h-[270px] h-full";
	@Input() defaultCustomContent: boolean = true;
}
