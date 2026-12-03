-- A class setting for the visual play mode (the cards board next to the commit graph). On by
-- default, which is how the game plays outside a class; a teacher who does not want students to
-- click their way through a level turns it off, and the class's levels are played in the terminal.
-- Like the graph settings it is read by the student's own browser and never enforced here: the
-- levels stay open to anyone outside the class. A column on the class row, so it costs no extra
-- writes, and every existing class keeps the mode it had.
ALTER TABLE classes ADD COLUMN visual_mode INTEGER NOT NULL DEFAULT 1;
