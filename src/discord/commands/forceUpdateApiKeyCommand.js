const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require("discord.js");
const { ErrorEmbed, SuccessEmbed } = require("../../contracts/embedHandler.js");
const { checkApiKeyStatus } = require("../../contracts/API/hypixelKeyValidator.js");
const hypixelRebornAPI = require("../../contracts/API/HypixelRebornAPI.js");
const config = require("../../../config.json");
const fs = require("fs");

const MODAL_CUSTOM_ID = "force-update-api-key-modal";
const INPUT_CUSTOM_ID = "new-api-key";

module.exports = {
  name: "force-update-api-key",
  description: "Replace the bot's Hypixel API key even if the current one is still working. Moderators only.",
  moderatorOnly: true,
  opensModal: true,
  modalCustomId: MODAL_CUSTOM_ID,

  execute: async (interaction) => {
    // showModal() must be the interaction's first response, so it can't be deferred first.
    // Unlike /update-api-key, this skips checking the current key's status entirely - the
    // whole point is to force a replacement regardless of whether it's currently working.
    const modal = new ModalBuilder().setCustomId(MODAL_CUSTOM_ID).setTitle("Force Update Hypixel API Key");
    const input = new TextInputBuilder().setCustomId(INPUT_CUSTOM_ID).setLabel("New Hypixel API key").setStyle(TextInputStyle.Short).setMinLength(30).setMaxLength(50).setRequired(true);

    modal.addComponents(new ActionRowBuilder().addComponents(input));

    await interaction.showModal(modal);
  },

  /**
   * @param {import("discord.js").ModalSubmitInteraction} interaction
   */
  handleModalSubmit: async (interaction) => {
    // Same verification as /update-api-key - the new key still has to actually work,
    // only the "is the current key broken" gate is skipped.
    const newApiKey = interaction.fields.getTextInputValue(INPUT_CUSTOM_ID).trim();
    const { status, message } = await checkApiKeyStatus(newApiKey);

    if (status !== "valid") {
      await interaction.editReply({ embeds: [new ErrorEmbed(`That key isn't valid: ${message}`)] });
      return;
    }

    config.minecraft.API.hypixelAPIkey = newApiKey;
    fs.writeFileSync("config.json", JSON.stringify(config, null, 2));

    hypixelRebornAPI.reinitialize(newApiKey);

    await interaction.editReply({ embeds: [new SuccessEmbed("The Hypixel API key has been force-updated and is now active.")] });
  }
};
