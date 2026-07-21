-- Pricing removed from menu items. A menu item is now a catalogue dish
-- (name + food type + details) with no price of its own; money is a per-plate
-- rate captured per OrderSession (perHeadRate x headCount). The per-item
-- pricing table is therefore dropped.

-- DropForeignKey
ALTER TABLE "MenuItemUnit" DROP CONSTRAINT "MenuItemUnit_menuItemId_fkey";

-- DropTable
DROP TABLE "MenuItemUnit";
