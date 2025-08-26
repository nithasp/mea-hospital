import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output, TemplateRef } from "@angular/core";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";

import { FlagSize } from "./flag.type";
import { ButtonComponent } from "@ui/button/button.component";
import { Observable } from "rxjs";

@Component({
	selector: "app-flag",
	standalone: true,
	imports: [CommonModule, IconComponent, ButtonComponent],
	templateUrl: "./flag.component.html",
	styleUrls: ["./flag.component.scss"]
})
export class FlagComponent extends BaseUiComponent {
	@Input() status: Status = "primary";
	@Input() icon: string = "";
	@Input() title?: string = "";
	@Input() title$?: Observable<string>;
	@Input() size: FlagSize | string = "md";
	@Input() classTitle: string = "";
	@Input() isBold: boolean = true;
	@Input() isCustomContent: boolean = false;
	@Input() isClosable: boolean = false;
	@Input() flagBodyContet: TemplateRef<any> | undefined;
	@Input() titleCtaTemplate: TemplateRef<any> | undefined;
	@Output() closeClicked = new EventEmitter<void>();

	public closeFlag() {
		this.closeClicked.emit();
	}
}
