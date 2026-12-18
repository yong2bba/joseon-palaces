// Each layer wraps independently. Repeating modules keep their own mip chain,
// so a tile edge never picks up a neighbouring panel or a sign.
export const enum Tex {
  White, Granite, Blocks, Brick, Roof, Wood, Plaster, Earth, Paving, Avenue, Beam, Eave, Lotus,
  Screen, Door, RedPlanks, Iron, Gallery, Paper, Hanji, Reed, Cloth, Course, BrickRed, TileEnd, Lattice, Bark, Moss, Scale, Leaves, Needles, Willow, Bloom, Grass,
  Sash, Pine, Perforated, WarmScreen, JadeWindow, GoldLattice, ScrollLeft, ScrollRight, Clock, Phoenix, SacredTurtle, DragonHorse, TwinDragon, TwinTurtle, Qilin, Meadow, CourtScreen, SideScreen, Transom, Sill, BlackBrick, SquareEnd, Rafter, CloudArm, Wadang, HeadBeam, GateLattice, Vents, ScrollEnd, Flags, ThroneLattice, ThroneLight, UpperLight, CouncilLattice, ThronePanel, CouncilPanel, FlowerShadow, Coffer, CofferHigh, Bang, Maru, Fret, Patina, GreenLeaf, Diamond, Maze, ShrineLeaf, Straw, Glaze, HamhwaScroll, LongLattice, ShortLattice, Post,
  LotusLeaf, BeamMiddle, Meoricho, CloudFace, ArmTip, BluePanel, Cheomcha, ArmEdge, ArmSide, CrossEnd, BlockFace, HornEnd, Spandrel, GreenBud, TabletRed, TabletGreen, TabletJewel, TabletGilt, TabletThunder, TabletBud, LakeLattice, LakePanel, Verse, Pane, ChamberVerse, LoftVerse, LiftingDoor, Bronze, Basin, Compass, Sign,
  // Reserved tail of the 8-bit material index. These sample the relief atlas.
  Dapdo=228, DapdoUpper, DapdoLower, DapdoDragon, ScrollStone, KeyStone, StoneDoor, Rank, LibraryBand,
  GardenTile, GardenTile2, GardenTile3, GardenTile4, GardenTile5, GardenStone, WallTile, WallSeal, Life1, Life2, Life3,
  FlowerTree, FlowerTree2, FlowerTree3, WallScript, WallScript2, MoonTile, RollEnd, PanEnd,
  // Rebind unused cells within each estate. These seals occur only
  // on Gyeongbokgung's four gates and do not share a page with the arcade.
  Lozenge=TwinTurtle, Encaustic=TwinDragon, Meander=SacredTurtle,
  WestSilk=DragonHorse, WestLotus=TwinTurtle, WestTie=Qilin, GalleryStone=SacredTurtle,
  StarFloor=Compass, EmpireBrick=Qilin, EmpireHeader=DragonHorse,
  Jeongjo=Clock, BlueCoffer=CofferHigh, SquarePaver=Clock, PressedCeiling=CofferHigh, HonghwaCoffer=Phoenix, MyeongRiser=KeyStone,
}
export const paint={
  stone:0xd5cbbb, slab:0xccc2ab, granite:0xbdae98, shadeStone:0xa39b8f,
  tile:0x4f5761,cap:0x3a424a,edge:0x2b333f,clay:0xb7a68e,white:0xf2edda,
  red:0xa54132,red2:0x813629,rust:0x9c4631,ink:0x2c2822,
  green:0x267766,verdigris:0x609985,deep:0x1d5046,dark:0x253938,
  jade:0x7aa58e,blue:0x356881,gold:0xf3c166,paper:0xe6d7ad,
  cedar:0x945739,darkwood:0x643722,oak:0xb3794c,umber:0x4c3327,
}
export const tint=(col:number,n:number)=>{
  const f=(x:number)=>Math.min(255,Math.max(0,Math.round(x*n)))
  return f(col>>>16)<<16|f((col>>8)&255)<<8|f(col&255)
}
